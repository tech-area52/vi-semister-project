# FleetFlow Manager

Advanced real-time logistics and fleet monitoring system.

## Getting Started

1. **Sign In**: Access the app at `/login`.
2. **Demo Credentials**:
   - **Admin**: `admin@fleetflow.com` / `password`
   - **Driver**: `driver@fleetflow.com` / `password`

## Core Features
- **Custom Auth**: JWT-based session management with role protection.
- **Admin Tools**: Full CRUD for Drivers, Trucks, Fuel Stations, and Salaries.
- **Assignment Logic**: intelligent route pairing (one truck per driver).
- **AI Assistant**: Real-time traffic analysis using Genkit.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **AI**: Genkit with Gemini
- **Auth**: jose (JWT) & bcryptjs
