# Hamilton Service Booking System

A full-stack web application for discovering local services and booking appointments. Customers can manage their bookings, while administrators manage the service catalogue and oversee appointments.

## What it is

Hamilton Service Booking System brings a React single-page application together with an ASP.NET Core REST API and a SQL Server database. It demonstrates an end-to-end booking workflow, including authentication, role-based access, data validation, and protection against duplicate appointment slots.

## Features

- **Customer accounts:** Register and log in with JWT-based authentication.
- **Role-based access:** Separate customer and administrator capabilities; new registrations receive the Customer role.
- **Service directory:** Browse available services, descriptions, prices, and durations.
- **Appointment booking:** Select a service, date, and start time, and add optional notes.
- **Booking management:** View upcoming appointments and cancel eligible bookings.
- **Admin dashboard:** Review bookings and customers, manage services, and update booking status.
- **Booking safeguards:** Reject past appointment times and prevent two active bookings from reserving the same date and start time.
- **API documentation:** Explore endpoints through Swagger UI.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Axios, React Router |
| Backend | C#, .NET 8, ASP.NET Core Web API |
| Data access | Entity Framework Core |
| Database | Microsoft SQL Server (SQL Server Express LocalDB by default) |
| Authentication | JWT bearer authentication and role-based authorization |

## Run locally

### Prerequisites

- .NET 8 SDK
- Node.js 20+ and npm
- SQL Server Express LocalDB on Windows, or another SQL Server instance

### 1. Start the backend API

From the repository root, open a PowerShell terminal:

```powershell
Set-Location .\backend\HamBooking.Api
dotnet restore
$env:Jwt__Key = "replace-with-a-random-secret-at-least-32-characters-long"
$env:Admin__Email = "admin@example.com"
$env:Admin__Password = "change-this-admin-password"
dotnet run --urls http://localhost:5000
```

The API creates the database schema on startup. By default, it connects to `(localdb)\MSSQLLocalDB`. To use another SQL Server, set `ConnectionStrings__DefaultConnection` to its connection string before starting the API.

The administrator account is bootstrapped only when both `Admin__Email` and `Admin__Password` are set. Keep local credentials private, use a unique JWT key of at least 32 bytes, and never commit real secrets.

- API: <http://localhost:5000>
- Swagger UI: <http://localhost:5000/swagger>

### 2. Start the frontend

Open a second PowerShell terminal from the repository root:

```powershell
Set-Location .\frontend
npm.cmd install
npm.cmd run dev
```

The Vite development server is available at <http://localhost:5173> and proxies `/api` requests to the backend at `http://localhost:5000`. If your API runs elsewhere, set `VITE_API_URL` to its API base URL (for example, `https://localhost:7001/api`). In non-PowerShell terminals, use `npm` instead of `npm.cmd`.

## Screenshots

Add screenshots to `docs/screenshots/` and replace these placeholders before publishing:

### Service browsing and booking

![Placeholder for the service directory and booking form](docs/screenshots/service-booking.png)

### Customer dashboard

![Placeholder for the customer dashboard and bookings](docs/screenshots/customer-dashboard.png)

### Admin dashboard

![Placeholder for the administrator dashboard](docs/screenshots/admin-dashboard.png)

## What I learned

- Building and connecting a typed React frontend to a REST API.
- Designing ASP.NET Core endpoints and request/response contracts.
- Modeling relational data with EF Core and enforcing booking rules at the database level.
- Implementing JWT authentication and role-based authorization across frontend and backend.
- Handling asynchronous form submissions, API errors, and date/time values in a user-facing workflow.
- Managing local configuration safely and documenting a repeatable development setup.

## Engineering notes

- An active booking is unique by date and start time, so concurrent duplicate requests are rejected by a database constraint.
- Booking date and time are treated as local service times; keep the application and database host time zones consistent with the service location.
- The starter initializes the schema with EF Core `EnsureCreated`. A production deployment should use migrations and add operational safeguards such as HTTPS, managed secrets, and structured logging.
