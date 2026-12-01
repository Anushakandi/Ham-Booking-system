using HamBooking.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HamBooking.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Name).HasMaxLength(120).IsRequired();
            entity.Property(user => user.Email).HasMaxLength(256).IsRequired();
            entity.HasIndex(user => user.Email).IsUnique();
            entity.Property(user => user.Role).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<Service>(entity =>
        {
            entity.ToTable("Services", table =>
            {
                table.HasCheckConstraint("CK_Services_Price", "[Price] >= 0");
                table.HasCheckConstraint("CK_Services_Duration", "[DurationMinutes] > 0");
            });
            entity.HasKey(service => service.Id);
            entity.Property(service => service.Name).HasMaxLength(120).IsRequired();
            entity.Property(service => service.Description).HasMaxLength(2000).IsRequired();
            entity.Property(service => service.Price).HasPrecision(10, 2);
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasKey(booking => booking.Id);
            entity.Property(booking => booking.Status).HasConversion<string>().HasMaxLength(20);
            entity.Property(booking => booking.Notes).HasMaxLength(1000);
            entity.HasIndex(booking => new { booking.BookingDate, booking.StartTime })
                .IsUnique()
                .HasFilter("[Status] <> N'Cancelled'");
            entity.HasOne(booking => booking.User)
                .WithMany(user => user.Bookings)
                .HasForeignKey(booking => booking.UserId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(booking => booking.Service)
                .WithMany(service => service.Bookings)
                .HasForeignKey(booking => booking.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
