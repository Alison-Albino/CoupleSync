# Overview

This is a Couple Calendar application - a shared platform for couples to manage their relationship moments together. The application allows couples to create and manage events (anniversaries, date nights, special moments, travel), maintain shared lists, and communicate through a messaging system. It's built as a full-stack TypeScript application with React frontend and Express backend, utilizing Replit's authentication system and PostgreSQL database.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with route-based authentication guards
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **Styling**: Custom design system with Tailwind CSS using CSS variables for theming
- **Authentication Flow**: Protected routes that redirect unauthenticated users to login

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Authentication**: Replit's OpenID Connect (OIDC) authentication with Passport.js strategy
- **Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple
- **API Design**: RESTful API structure with route-based organization
- **Error Handling**: Centralized error middleware with structured error responses
- **Development**: Hot reload with Vite middleware integration in development mode

## Database Architecture
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Schema Design**: 
  - User profiles with partner information and anniversary dates
  - Events system with categories (anniversary, date-night, special-moment, travel)
  - Shared lists with items and completion tracking
  - Messaging system for couple communication
  - Session storage table for authentication persistence
- **Migrations**: Drizzle Kit for schema migrations and database management

## Data Layer
- **Storage Pattern**: Repository pattern with interface-based storage abstraction
- **Database Connection**: Connection pooling with Neon serverless PostgreSQL
- **Data Validation**: Zod schemas for runtime validation integrated with Drizzle
- **Type Safety**: End-to-end TypeScript types shared between client and server

## Authentication & Authorization
- **Provider**: Replit OIDC authentication with automatic user provisioning
- **Session Security**: HTTP-only cookies with 7-day expiration and secure flags
- **User Management**: Automatic user creation/updates on login with profile customization
- **Route Protection**: Middleware-based authentication checks on all protected endpoints

## Development & Build
- **Module System**: ES modules throughout the stack
- **Build Process**: Vite for frontend bundling, esbuild for server bundling
- **Development Tools**: TSX for TypeScript execution, Drizzle Studio for database management
- **Code Organization**: Shared types and schemas between client and server via shared directory

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database with connection pooling
- **Authentication**: Replit's OIDC authentication service for user management
- **Session Storage**: PostgreSQL-backed session store for authentication persistence

## Frontend Libraries
- **UI Components**: Radix UI primitives for accessible component foundation
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **State Management**: TanStack Query for server state caching and synchronization
- **Form Handling**: React Hook Form with Zod resolvers for form validation
- **Date Handling**: date-fns for date manipulation and formatting

## Backend Services
- **Web Framework**: Express.js with TypeScript for API development
- **Database Client**: Neon serverless driver with WebSocket support for PostgreSQL
- **Authentication**: Passport.js with OpenID Connect strategy for Replit integration
- **Session Management**: connect-pg-simple for PostgreSQL session storage

## Development Tools
- **Build Tools**: Vite for frontend development and bundling, esbuild for server compilation
- **Database Management**: Drizzle Kit for migrations and schema management
- **Type Safety**: Zod for runtime validation and TypeScript integration
- **Development Environment**: Replit-specific plugins for development banner and cartographer