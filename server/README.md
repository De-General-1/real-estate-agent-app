# Server Architecture - Professionally Organized

## New Directory-Based Structure

### Repositories (Data Access Layer)
- `repositories-user.repository.ts` - User database operations
- `repositories-property.repository.ts` - Property database operations  
- `repositories-license.repository.ts` - License database operations
- `repositories-appointment.repository.ts` - Appointment database operations
- `repositories-availability.repository.ts` - Availability database operations

### Services (Business Logic Layer)
- `services-auth.service.ts` - Authentication business logic
- `services-user.service.ts` - User business logic
- `services-property.service.ts` - Property business logic
- `services-license.service.ts` - License business logic
- `services-appointment.service.ts` - Appointment business logic
- `services-availability.service.ts` - Availability business logic

### Controllers (HTTP Request Handlers)
- `controllers-auth.controller.ts` - Authentication endpoints
- `controllers-property.controller.ts` - Property endpoints
- `controllers-license.controller.ts` - License endpoints
- `controllers-appointment.controller.ts` - Appointment endpoints
- `controllers-admin.controller.ts` - Admin endpoints
- `controllers-availability.controller.ts` - Availability endpoints

### Middleware (Request Processing)
- `middleware-auth.middleware.ts` - Authentication & authorization
- `middleware-validation.middleware.ts` - Request validation
- `middleware-upload.middleware.ts` - File upload handling

### Routes (Clean Route Definitions)
- `routes-auth.routes.ts` - Authentication routes
- `routes-property.routes.ts` - Property routes
- `routes-license.routes.ts` - License routes
- `routes-appointment.routes.ts` - Appointment routes
- `routes-admin.routes.ts` - Admin routes
- `routes-availability.routes.ts` - Availability routes
- `routes-agent.routes.ts` - Agent-specific routes

### Configuration
- `config-auth.config.ts` - Passport.js configuration
- `db.ts` - Database connection
- `vite.ts` - Development server setup

### Main Files
- `index.ts` - Server entry point
- `routes.ts` - Main route registration

## Benefits of New Structure

✅ **Single Responsibility** - Each file has one clear purpose
✅ **Separation of Concerns** - Data, business logic, and HTTP handling separated
✅ **Testability** - Easy to unit test individual components
✅ **Maintainability** - Changes isolated to specific layers
✅ **Scalability** - Easy to add new features
✅ **Professional Standards** - Industry-standard architecture
✅ **Reusable Middleware** - DRY principle applied
✅ **Clean Routes** - Easy to understand API structure