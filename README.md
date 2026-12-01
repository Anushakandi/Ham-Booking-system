# Hamilton Service Booking System

A full-stack booking system starter with a .NET 8 Web API, Entity Framework Core, SQL Server LocalDB, JWT authentication, and a React/TypeScript/Vite frontend.

## Requirements

- .NET 8 SDK
- Node.js 20+ and npm
- SQL Server Express LocalDB (Windows)

## Backend

From `backend/HamBooking.Api`:

```powershell
dotnet restore
$env:Jwt__Key = "replace-with-a-random-secret-at-least-32-characters-long"
$env:Admin__Email = "admin@example.com"
$env:Admin__Password = "change-this-admin-password"
dotnet run
```

The API creates the database schema on startup. It connects to `(localdb)\MSSQLLocalDB` by default; override `ConnectionStrings__DefaultConnection` for another SQL Server. Administrator credentials are bootstrapped only when both `Admin__Email` and `Admin__Password` are configured. New registrations always receive the Customer role. Browse `/swagger` for the API.

The sample JWT signing key in `appsettings.json` is for local development only. Always set `Jwt__Key` to a secure secret outside local development. Do not commit credentials.

## Frontend

From `frontend`:

```powershell
npm.cmd install
npm.cmd run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`. If the API uses another address, set `VITE_API_URL` to its base URL (for example `https://localhost:7001/api`). The frontend is available at `http://localhost:5173`.

## Project layout

### Backend files

- `backend/HamBooking.Api/HamBooking.Api.csproj` — .NET 8 target framework and EF Core, SQL Server, JWT, and Swagger dependencies.
- `backend/HamBooking.Api/Program.cs` — dependency registration, LocalDB schema initialization, middleware, CORS, authentication, and Swagger setup.
- `backend/HamBooking.Api/appsettings.json` — default SQL Server and development JWT configuration.
- `backend/HamBooking.Api/Models/Entities.cs` — user, service, booking, and role/status definitions.
- `backend/HamBooking.Api/Data/AppDbContext.cs` — EF Core entity configuration and database indexes.
- `backend/HamBooking.Api/Data/AdminBootstrapper.cs` — optional environment-configured initial administrator.
- `backend/HamBooking.Api/Security/PasswordHasher.cs` — salted PBKDF2 password hashing and verification.
- `backend/HamBooking.Api/Contracts/ApiContracts.cs` — validated API input and response records.
- `backend/HamBooking.Api/Controllers/AuthController.cs` — customer registration and JWT login.
- `backend/HamBooking.Api/Controllers/UsersController.cs` — administrator-only user listing and deletion.
- `backend/HamBooking.Api/Controllers/ServicesController.cs` — public service listing and administrator CRUD.
- `backend/HamBooking.Api/Controllers/BookingsController.cs` — booking CRUD, ownership rules, past-date checks, and duplicate-slot protection.

### Root and generated files

- `.gitignore` — excludes .NET and Node build output, installed packages, local environment files, and development settings.
- `frontend/package-lock.json` — pins the frontend dependency tree for repeatable installs.

### Frontend files

- `frontend/package.json` — frontend dependencies and npm scripts.
- `frontend/index.html` — Vite HTML entry point.
- `frontend/vite.config.ts` — React plugin and backend API proxy.
- `frontend/tsconfig.json` — strict TypeScript configuration for the browser app.
- `frontend/tailwind.config.js`, `frontend/postcss.config.js` — Tailwind and PostCSS configuration.
- `frontend/src/main.tsx` — React root and global CSS entry point.
- `frontend/src/App.tsx` — routes, shared navigation, and access guards.
- `frontend/src/types.ts` — frontend API entity types.
- `frontend/src/api.ts` — Axios client and API calls.
- `frontend/src/auth.tsx` — JWT persistence and authentication context.
- `frontend/src/date.ts` — local calendar date formatting for Hamilton service dates.
- `frontend/src/styles.css` — Tailwind layers and shared responsive styling.
- `frontend/src/components/Layout.tsx` — application shell and navigation.
- `frontend/src/pages/AuthPages.tsx` — login and registration pages.
- `frontend/src/pages/Dashboard.tsx` — customer landing page.
- `frontend/src/pages/Services.tsx` — service directory and booking form.
- `frontend/src/pages/MyBookings.tsx` — customer booking list and cancellation.
- `frontend/src/pages/AdminDashboard.tsx` — administrator overview and management links/data.

## Notes

- Bookings use a unique index on booking date and start time, so concurrent requests cannot reserve the same slot. A conflict is returned as HTTP 409.
- Booking date/time are interpreted as local service times; configure the database/application host timezone consistently with Hamilton.
- Schema creation currently uses `EnsureCreated` for a simple starter. Use EF Core migrations for production schema evolution.
- For production, use HTTPS, a managed secret store, database migrations, email verification, refresh-token/session revocation, stronger booking duration-overlap rules, and operational logging.
