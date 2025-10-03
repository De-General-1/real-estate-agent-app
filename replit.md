# GO SHOW - Real Estate Showing Platform

## Overview

GO SHOW is a comprehensive real estate showing and lead generation platform built as a full-stack web application. The system provides role-based dashboards for three distinct user types: Agents, Clients, and Admins. The platform enables property listing management, appointment scheduling, license verification, and comprehensive user management across the real estate showing ecosystem.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing with role-based protected routes
- **State Management**: Zustand for global state management and React Query for server state management
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Design System**: New York style variant of shadcn/ui with neutral color scheme and CSS variables for theming

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for type safety across the entire stack
- **Authentication**: Passport.js with local strategy for email/password authentication
- **Session Management**: Express sessions with PostgreSQL session store for persistent login state
- **Password Security**: Crypto module with scrypt hashing for secure password storage
- **API Design**: RESTful endpoints with role-based access control and consistent error handling

### Database Design
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Connection**: Neon serverless PostgreSQL with connection pooling for scalability
- **Data Models**: Comprehensive schema including users, properties, licenses, appointments, and availability tracking
- **Relationships**: Properly normalized database with foreign key constraints and relational data integrity

### Authentication & Authorization
- **Strategy**: Session-based authentication with secure password hashing
- **Role System**: Three-tier role system (agent, client, admin) with granular permissions
- **Protection**: Route-level protection with role-based access control
- **Session Store**: PostgreSQL-backed session storage for production reliability

### File Structure
- **Monorepo Structure**: Shared schema and types between client and server
- **Client Directory**: React application with organized component structure
- **Server Directory**: Express application with modular routing and middleware
- **Shared Directory**: Common TypeScript definitions and database schema

### Development Workflow
- **Build System**: Vite for fast development and optimized production builds
- **Type Checking**: Comprehensive TypeScript configuration across all packages
- **Development Server**: Hot module replacement with error overlay for development efficiency
- **Production Build**: Optimized bundling with ESBuild for server-side code

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with automatic scaling and connection pooling
- **Drizzle ORM**: Type-safe database toolkit with migration management and query builder

### Authentication Infrastructure
- **Passport.js**: Extensible authentication middleware with local strategy implementation
- **Express Session**: Session management with PostgreSQL store integration

### UI Component Libraries
- **Radix UI**: Unstyled, accessible UI primitives for complex components like dialogs, dropdowns, and forms
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide React**: Comprehensive icon library with consistent styling

### Development Tools
- **Vite**: Next-generation frontend build tool with fast HMR and optimized bundling
- **TypeScript**: Static type checking across frontend, backend, and shared code
- **React Query**: Server state management with caching, synchronization, and background updates

### Styling and Theming
- **CSS Variables**: Dynamic theming system with light/dark mode support
- **Tailwind Config**: Extended configuration with custom colors, spacing, and component variants
- **Component Variants**: Class variance authority for consistent component styling patterns

### Form Management
- **React Hook Form**: Performant form library with minimal re-renders
- **Hookform Resolvers**: Integration with Zod for schema-based form validation
- **Zod**: TypeScript-first schema validation for runtime type checking

### Date and Time
- **Date-fns**: Modular date utility library for appointment scheduling and time formatting

### Development Environment
- **Replit Integration**: Specialized plugins for Replit development environment including runtime error overlay and development banner

MISSING BACKEND FEATURES
Core Functionality
❌ Property Search & Filtering (by price, location, bedrooms, etc.)

❌ Property Image Upload & Management (multiple images per property)

❌ Email Notifications (appointment confirmations, license updates)

❌ Calendar Integration for availability management

❌ Property Status Management (active, sold, pending, etc.)

Advanced Features
❌ Lead Generation System (client inquiries, contact forms)

❌ Property Analytics (views, favorites, engagement metrics)

❌ Appointment Reminders (automated notifications)

❌ Document Management (contracts, disclosures, etc.)

❌ Property Favorites/Watchlist for clients

Business Logic
❌ Appointment Conflict Prevention (double-booking protection)

❌ License Expiration Tracking and renewal reminders

❌ Property Viewing History tracking

❌ Agent Performance Metrics (listings, appointments, conversions)

API Enhancements
❌ Pagination for property listings

❌ Advanced Search Endpoints with filters

❌ Bulk Operations (mass property updates)

❌ Data Export capabilities (CSV, PDF reports)

Security & Validation
❌ Rate Limiting on API endpoints

❌ Input Sanitization for XSS protection

❌ File Upload Validation (image types, sizes)

❌ API Key Management for external integrations

Integration Readiness
❌ MLS Integration endpoints (Multiple Listing Service)

❌ Third-party Calendar sync (Google Calendar, Outlook)

❌ Payment Processing setup (for premium features)

❌ SMS Notifications integration

📋 PRIORITY TODO LIST
Phase 1: Core Completion
Property Image Management - Multiple image upload/storage

Advanced Property Search - Filters, sorting, pagination

Email Notification System - Appointment/license updates

Property Status Workflow - Active/sold/pending states

Appointment Conflict Prevention - Scheduling validation

Phase 2: User Experience
Property Favorites System - Client watchlists

Lead Generation - Inquiry forms and tracking

Calendar Integration - Agent availability management

Document Upload - License documents, contracts

Property Analytics - View tracking, engagement

Phase 3: Business Features
Agent Performance Dashboard - Metrics and reporting

Bulk Operations - Mass property management

Advanced Notifications - SMS, push notifications

Data Export - Reports and analytics export

Rate Limiting & Security - API protection