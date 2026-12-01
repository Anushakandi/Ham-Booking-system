using HamBooking.Api.Contracts;
using HamBooking.Api.Data;
using HamBooking.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HamBooking.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ServicesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Service>>> GetServices() =>
        Ok(await db.Services.AsNoTracking().OrderBy(service => service.Name).ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Service>> GetService(int id)
    {
        var service = await db.Services.AsNoTracking().SingleOrDefaultAsync(candidate => candidate.Id == id);
        return service is null ? NotFound() : Ok(service);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<Service>> CreateService(ServiceRequest request)
    {
        var service = new Service
        {
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            Price = request.Price,
            DurationMinutes = request.DurationMinutes
        };
        db.Services.Add(service);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetService), new { id = service.Id }, service);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateService(int id, ServiceRequest request)
    {
        var service = await db.Services.FindAsync(id);
        if (service is null)
        {
            return NotFound();
        }

        service.Name = request.Name.Trim();
        service.Description = request.Description.Trim();
        service.Price = request.Price;
        service.DurationMinutes = request.DurationMinutes;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteService(int id)
    {
        var service = await db.Services.Include(candidate => candidate.Bookings)
            .SingleOrDefaultAsync(candidate => candidate.Id == id);
        if (service is null)
        {
            return NotFound();
        }

        if (service.Bookings.Count > 0)
        {
            return Conflict(new { message = "Services with booking history cannot be deleted." });
        }

        db.Services.Remove(service);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
