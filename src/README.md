# CLKDIT - Event Planning Marketplace

## Overview
CLKDIT is a comprehensive mobile-first web application for event planning marketplace, connecting clients with vendors for weddings, birthdays, corporate events, and media production services.

## Features
- **Multi-Role Support**: Client, Vendor, and Admin dashboards
- **Real-Time Chat**: Instant messaging between clients and vendors
- **Service Management**: Complete vendor portfolio and service management
- **Event Planning Tools**: Task management, budget tracking, guest lists, and calendars
- **Booking System**: End-to-end booking workflow with status tracking
- **Review System**: Verified reviews and ratings
- **Mobile-First Design**: Optimized for mobile devices with PWA support

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase with Hono edge functions
- **Authentication**: Supabase Auth with social login support
- **Database**: Supabase PostgreSQL with KV store pattern
- **Real-time**: Supabase Realtime for chat and notifications
- **UI Components**: ShadCN/UI with custom CLKDIT theming

## Project Structure
```
├── components/           # React components
│   ├── Auth/            # Authentication components
│   ├── ui/              # ShadCN UI components
│   └── figma/           # Figma-specific components
├── supabase/functions/  # Backend API endpoints
├── utils/               # Utility functions and contexts
├── styles/              # Global CSS and Tailwind configuration
└── public/              # PWA manifest and service worker
```

## Quick Start

1. **Environment Setup**
   - Ensure Supabase credentials are configured
   - All required environment variables are pre-configured in deployment

2. **Development**
   ```bash
   npm run dev
   ```

3. **Production Build**
   ```bash
   npm run build
   ```

## Authentication
- Email/password registration and login
- Social login (Google, GitHub) - requires OAuth app setup
- Role-based access control (client/vendor/admin)
- Automatic session management

## API Documentation
Refer to `API_REQUIREMENTS.md` for complete API documentation and integration requirements.

## Backend Setup
Refer to `SUPABASE_SETUP.md` for detailed backend configuration and deployment instructions.

## Architecture
- Three-tier architecture: Frontend → API Server → Database
- Mobile-first responsive design
- Real-time features with WebSocket connections
- PWA capabilities for mobile installation
- Component-based architecture with TypeScript

## Key Components

### Core Features
- **SplashScreen**: App introduction and role selection
- **GettingStarted**: Discovery page for browsing without account
- **Service Management**: Complete CRUD for vendor services
- **Booking System**: Client booking with vendor confirmation
- **Chat System**: Real-time messaging with file support
- **Event Planning**: Multi-event management with tools

### Dashboards
- **VendorDashboard**: Analytics, bookings, and business management
- **ClientDashboard**: Event planning, bookings, and task management
- **AdminDashboard**: Platform management and analytics

### Planning Tools
- **TaskManager**: Event task management with timelines
- **BudgetTracker**: Budget planning and expense tracking
- **GuestListManager**: Guest management with RSVP tracking
- **CalendarIntegration**: Event scheduling and availability
- **Moodboard**: Visual inspiration and planning boards

## Status
✅ **Production Ready** - All core functionality implemented and tested

## Version
CLKDIT v1.0 - January 2025

## License
MIT License - See `Attributions.md` for third-party attributions