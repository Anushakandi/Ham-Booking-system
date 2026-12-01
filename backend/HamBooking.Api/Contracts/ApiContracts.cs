using System.ComponentModel.DataAnnotations;
using HamBooking.Api.Models;

namespace HamBooking.Api.Contracts;

public sealed record RegisterRequest(
    [param: Required, StringLength(120, MinimumLength = 2)] string Name,
    [param: Required, EmailAddress, StringLength(256)] string Email,
    [param: Required, MinLength(10), StringLength(128)] string Password);

public sealed record LoginRequest(
    [param: Required, EmailAddress] string Email,
    [param: Required] string Password);

public sealed record AuthResponse(int Id, string Name, string Email, UserRole Role, string Token);
public sealed record UserResponse(int Id, string Name, string Email, UserRole Role);

public sealed record ServiceRequest(
    [param: Required, StringLength(120, MinimumLength = 2)] string Name,
    [param: Required, StringLength(2000, MinimumLength = 3)] string Description,
    [param: Range(0, 1000000)] decimal Price,
    [param: Range(1, 1440)] int DurationMinutes);

public sealed record BookingRequest(
    [param: Range(1, int.MaxValue)] int ServiceId,
    DateOnly BookingDate,
    TimeOnly StartTime,
    BookingStatus Status = BookingStatus.Pending,
    [param: StringLength(1000)] string? Notes = null);

public sealed record BookingResponse(
    int Id,
    int UserId,
    string CustomerName,
    int ServiceId,
    string ServiceName,
    decimal Price,
    int DurationMinutes,
    DateOnly BookingDate,
    TimeOnly StartTime,
    BookingStatus Status,
    string? Notes);

public static class ContractMappings
{
    public static UserResponse ToResponse(this User user) =>
        new(user.Id, user.Name, user.Email, user.Role);

    public static BookingResponse ToResponse(this Booking booking) =>
        new(
            booking.Id,
            booking.UserId,
            booking.User?.Name ?? "",
            booking.ServiceId,
            booking.Service?.Name ?? "",
            booking.Service?.Price ?? 0,
            booking.Service?.DurationMinutes ?? 0,
            booking.BookingDate,
            booking.StartTime,
            booking.Status,
            booking.Notes);
}
