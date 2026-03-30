# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

When working ALWAYS start by making a markdown plan in thoughts/

- If a plan markdown already exists, or is provided by the user, work from the existing document instead of making a new one
- As you work update the thought markdown with changes and progress
- If you change the system or architecture documented in THIS DOCUMENT, UPDATE IT
- NEVER read the .env file, it has credentials that should not be in the context

## Project Overview

Foodie is a full-stack web application for managing restaurants/places with team collaboration. Built with SolidJS frontend, Deno backend with tRPC, and Deno KV database.

## Commands

### Development
- `deno task dev` - Run full stack (frontend + backend concurrently)
- `deno task dev:frontend` - Frontend only (Vite on port 3000)
- `deno task dev:backend` - Backend only (port 8080, watches for changes)

### Build & Deploy
- `npm run build` - Build frontend to `dist/`
- `deno task deploy` - Build and deploy to Deno Deploy

### Formatting
- `npm run style` - Format code with Prettier
- `npm run style:ci` - Check formatting (CI)

### Utilities
- `deno task keygen` - Generate keys
- `deno task import` - Import data to KV

## Architecture

### Directory Structure
```
src/
├── client/          # SolidJS frontend (Vite root at src/client)
│   ├── root/        # App shell, routes, NavBar
│   ├── auth/        # Auth0 provider and guards
│   ├── data/        # tRPC client, stores, SignalStore base class
│   ├── components/  # Shared UI components (Button, Modal, Maps, etc.)
│   ├── places/      # Places feature module
│   ├── cities/      # Cities feature module
│   ├── tags/        # Tags feature module
│   ├── teams/       # Teams feature module
│   └── user/        # User profile module
└── server/          # Deno backend
    ├── server.ts    # Main entry (Deno.serve)
    ├── trpc.ts      # tRPC router & middleware
    ├── context.ts   # Request context & store initialization
    └── [feature]/   # Feature modules (routes + KV store)
```

### Data Flow
```
UI Components → useStores() → Feature Stores → useTrpc() → tRPC Client → Backend → Deno KV
```

### Key Patterns

**Frontend Providers** (wrap app in `src/client/root/App.tsx`):
- `AuthProvider` - Auth0 authentication
- `TrpcProvider` - tRPC client
- `StoresProvider` - Domain stores accessed via `useStores()`
- `MapsProvider` - Google Maps API

**Store Pattern**: Feature stores extend `SignalStore` base class (`src/client/data/signalStore.ts`) using Solid-JS `createStore` for reactive state.

**Backend tRPC**:
- `authProcedure` - JWT-protected endpoints
- `publicProcedure` - Open endpoints
- Routes organized by domain in feature folders

**Deno KV Storage**: Custom store classes per domain with indexing patterns:
- `associativeIndex` - One-to-many (e.g., tags per place)
- `singularIndex` - Many-to-one (e.g., city per place)

### Type Safety
- Zod schemas define server-side validation
- Types inferred from schemas and shared with client
- Strict TypeScript enabled

## Code Style

- Prettier: single quotes, no semicolons, trailing commas
- SolidJS JSX (not React)
- Tailwind CSS v4 for styling with dark mode support
- Component files: PascalCase
- Store classes: `${Feature}Store`

## Environment Variables

Frontend (VITE_ prefix):
- `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`
- `VITE_GMAP_API_KEY`

Backend:
- `PORT`, `DENO_DEPLOYMENT_ID`
- Auth0 and push notification configs