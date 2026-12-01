using HamBooking.Api.Contracts;
using HamBooking.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HamBooking.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public sealed class UsersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserResponse>>> GetUsers() =>
        Ok(await db.Users.AsNoTracking().OrderBy(user => user.Name).Select(user =>
            new UserResponse(user.Id, user.Name, user.Email, user.Role)).ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserResponse>> GetUser(int id)
    {
        var user = await db.Users.AsNoTracking().SingleOrDefaultAsync(candidate => candidate.Id == id);
        return user is null ? NotFound() : Ok(user.ToResponse());
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await db.Users.Include(candidate => candidate.Bookings)
            .SingleOrDefaultAsync(candidate => candidate.Id == id);
        if (user is null)
        {
            return NotFound();
        }

        if (user.Bookings.Count > 0)
        {
            return Conflict(new { message = "Users with booking history cannot be deleted." });
        }

        db.Users.Remove(user);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
