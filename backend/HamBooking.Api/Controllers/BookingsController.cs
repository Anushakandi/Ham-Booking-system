using System.Security.Claims;
using HamBooking.Api.Contracts;
using HamBooking.Api.Data;
using HamBooking.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HamBooking.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class BookingsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookingResponse>>> GetBookings()
    {
        IQueryable<Booking> query = db.Bookings.AsNoTracking()
            .Include(booking => booking.User)
            .Include(booking => booking.Service);
        if (!IsAdmin())
        {
            query = query.Where(booking => booking.UserId == CurrentUserId());
        }

        var bookings = await query.OrderByDescending(booking => booking.BookingDate)
            .ThenBy(booking => booking.StartTime)
            .ToListAsync();
        return Ok(bookings.Select(booking => booking.ToResponse()));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookingResponse>> GetBooking(int id)
    {
        var booking = await db.Bookings.AsNoTracking()
            .Include(candidate => candidate.User)
            .Include(candidate => candidate.Service)
            .SingleOrDefaultAsync(candidate => candidate.Id == id);
        if (booking is null)
        {
            return NotFound();
        }

        if (!IsAdmin() && booking.UserId != CurrentUserId())
        {
            return Forbid();
        }

        return Ok(booking.ToResponse());
    }

    [HttpPost]
    public async Task<ActionResult<BookingResponse>> CreateBooking(BookingRequest request)
    {
        if (request.BookingDate < DateOnly.FromDateTime(DateTime.Today) ||
            (request.BookingDate == DateOnly.FromDateTime(DateTime.Today) &&
             request.StartTime <= TimeOnly.FromDateTime(DateTime.Now)))
        {
            return BadRequest(new { message = "Bookings must be scheduled for a future date and time." });
        }

        if (!await db.Services.AnyAsync(service => service.Id == request.ServiceId))
        {
            return BadRequest(new { message = "The selected service does not exist." });
        }

        var booking = new Booking
        {
            UserId = CurrentUserId(),
            ServiceId = request.ServiceId,
            BookingDate = request.BookingDate,
            StartTime = request.StartTime,
            Status = BookingStatus.Pending,
            Notes = request.Notes?.Trim()
        };
        db.Bookings.Add(booking);
        return await SaveBooking(booking);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BookingResponse>> UpdateBooking(int id, BookingRequest request)
    {
        var booking = await db.Bookings.SingleOrDefaultAsync(candidate => candidate.Id == id);
        if (booking is null)
        {
            return NotFound();
        }

        if (!IsAdmin() && booking.UserId != CurrentUserId())
        {
            return Forbid();
        }

        if (!IsAdmin() && booking.Status == BookingStatus.Cancelled)
        {
            return BadRequest(new { message = "Cancelled bookings cannot be edited." });
        }

        if (!IsAdmin() && request.Status is not BookingStatus.Pending and not BookingStatus.Cancelled)
        {
            return BadRequest(new { message = "Customers cannot set this booking status." });
        }

        if (request.BookingDate < DateOnly.FromDateTime(DateTime.Today) ||
            (request.BookingDate == DateOnly.FromDateTime(DateTime.Today) &&
             request.StartTime <= TimeOnly.FromDateTime(DateTime.Now)))
        {
            return BadRequest(new { message = "Bookings must be scheduled for a future date and time." });
        }

        if (!await db.Services.AnyAsync(service => service.Id == request.ServiceId))
        {
            return BadRequest(new { message = "The selected service does not exist." });
        }

        booking.ServiceId = request.ServiceId;
        booking.BookingDate = request.BookingDate;
        booking.StartTime = request.StartTime;
        booking.Notes = request.Notes?.Trim();
        if (IsAdmin())
        {
            booking.Status = request.Status;
        }
        else if (request.Status == BookingStatus.Cancelled)
        {
            booking.Status = BookingStatus.Cancelled;
        }

        return await SaveBooking(booking, created: false);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteBooking(int id)
    {
        var booking = await db.Bookings.SingleOrDefaultAsync(candidate => candidate.Id == id);
        if (booking is null)
        {
            return NotFound();
        }

        if (!IsAdmin() && booking.UserId != CurrentUserId())
        {
            return Forbid();
        }

        db.Bookings.Remove(booking);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<ActionResult<BookingResponse>> SaveBooking(Booking booking, bool created = true)
    {
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 2601 or 2627 })
        {
            return Conflict(new { message = "That date and time is already booked." });
        }

        await db.Entry(booking).Reference(candidate => candidate.User).LoadAsync();
        await db.Entry(booking).Reference(candidate => candidate.Service).LoadAsync();
        var response = booking.ToResponse();
        return created
            ? CreatedAtAction(nameof(GetBooking), new { id = booking.Id }, response)
            : Ok(response);
    }

    private bool IsAdmin() => User.IsInRole(UserRole.Admin.ToString());
    private int CurrentUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
