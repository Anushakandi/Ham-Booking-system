using HamBooking.Api.Models;
using HamBooking.Api.Security;
using Microsoft.EntityFrameworkCore;

namespace HamBooking.Api.Data;

public static class AdminBootstrapper
{
    public static async Task EnsureAdminAsync(AppDbContext db, IConfiguration configuration)
    {
        var email = configuration["Admin:Email"]?.Trim().ToLowerInvariant();
        var password = configuration["Admin:Password"];
        if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password) || password.Length < 12)
        {
            throw new InvalidOperationException("Configure both Admin:Email and an Admin:Password of at least 12 characters.");
        }

        if (await db.Users.AnyAsync(user => user.Email == email))
        {
            return;
        }

        db.Users.Add(new User
        {
            Name = "Administrator",
            Email = email,
            PasswordHash = PasswordHasher.Hash(password),
            Role = UserRole.Admin
        });
        await db.SaveChangesAsync();
    }
}
