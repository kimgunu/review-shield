# Overview

This is a Korean review management platform called "Review Shield" that helps businesses monitor and manage malicious reviews on Naver Place. The application provides subscription-based services for monitoring malicious reviews, automated removal processes, and review reply management. It features a complete full-stack architecture with authentication, payment processing, and administrative tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API architecture with structured error handling
- **Session Management**: Express session with PostgreSQL session store
- **File Structure**: Monorepo structure with shared schema between client and server

## Authentication System
- **Provider**: Replit OpenID Connect (OIDC) authentication
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Authorization**: Passport.js with custom strategy implementation
- **Security**: HTTP-only cookies with secure session management

## Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Schema Structure**:
  - Users table with Stripe integration fields
  - Naver accounts for platform connections
  - Malicious reviews tracking with status management
  - Review replies with approval workflows
  - Session storage for authentication

## Payment Processing
- **Provider**: Stripe for subscription and one-time payments
- **Integration**: Stripe React components with server-side webhook handling
- **Subscription Plans**: Multiple tiers (basic, standard, premium) with feature differentiation
- **Customer Management**: Stripe customer creation and subscription lifecycle management

## External Service Integrations
- **Naver Platform**: Account connection for review monitoring and management
- **Email/Notifications**: Built-in notification system for review alerts
- **File Storage**: Local asset management with build-time optimization

## Development Workflow
- **Build Process**: Vite for frontend bundling, esbuild for server compilation
- **Development Server**: Hot module replacement with Vite middleware integration
- **Type Safety**: Shared TypeScript schemas between frontend and backend
- **Database Migrations**: Drizzle Kit for schema management and migrations

# External Dependencies

## Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **Replit Authentication**: OpenID Connect provider for user authentication and session management

## Payment Services
- **Stripe**: Complete payment processing including subscriptions, one-time payments, and customer management
- **Stripe React**: Frontend payment components and form handling

## Development Tools
- **Vercel/Replit**: Deployment and hosting platform with integrated development environment
- **Vite**: Frontend build tool with development server and hot module replacement

## UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for styling and responsive design
- **Lucide React**: Icon library for consistent iconography

## Database & ORM
- **Drizzle ORM**: Type-safe database interactions with PostgreSQL
- **Neon Serverless**: Database connection pooling and management