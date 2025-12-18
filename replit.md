# SentinelX – Real-Time AI Network Threat Monitor

## Overview

SentinelX is a real-time network threat monitoring system that uses machine learning-inspired anomaly detection to analyze network traffic and identify emergent cyber threats. The application simulates network flow ingestion, detects anomalies using rule-based logic combined with anomaly scoring, and classifies threats into categories like port scans, DDoS attacks, and data exfiltration attempts.

The system provides two main interfaces:
1. **Main Dashboard** - Real-time visualization of network flows, traffic statistics, and anomaly charts
2. **SOC Analyst Dashboard** - Threat investigation panel with alert management, network topology visualization, and remediation actions

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme variables for dark/cybersecurity aesthetic
- **Charts**: Chart.js with react-chartjs-2 for traffic visualization

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api` prefix
- **Threat Detection**: Custom rule-based anomaly detection engine in `server/threat-detection.ts`
- **Data Validation**: Zod schemas for request/response validation
- **Build System**: esbuild for server bundling, Vite for client

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Tables**: 
  - `users` - User authentication
  - `network_flows` - Network traffic records with anomaly scores
  - `threat_alerts` - Detected threat incidents
  - `investigation_actions` - SOC analyst response actions
  - `system_stats` - Aggregated system metrics

### Threat Detection Engine
- Analyzes network flows for anomalous patterns
- Classifies threats into: Port Scan, DDoS, Data Exfiltration, Suspicious Rare Port, Generic Anomaly
- Assigns severity levels: low, medium, high, critical
- Maintains in-memory cache for pattern detection across flows

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components including dashboard widgets
    pages/        # Route pages (dashboard, soc-analyst)
    lib/          # API client, utilities, query client
server/           # Express backend
  routes.ts       # API endpoint definitions
  storage.ts      # Database access layer
  threat-detection.ts  # ML/rule-based detection logic
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and migrations

### Frontend Libraries
- **@tanstack/react-query**: Data fetching and caching
- **chart.js / react-chartjs-2**: Traffic and anomaly visualizations
- **date-fns**: Date formatting utilities
- **wouter**: Client-side routing

### UI Framework
- **shadcn/ui**: Pre-built accessible components
- **Radix UI**: Headless UI primitives
- **Tailwind CSS**: Utility-first styling
- **class-variance-authority**: Component variant management

### Build Tools
- **Vite**: Frontend development server and bundler
- **esbuild**: Server-side TypeScript bundling
- **tsx**: TypeScript execution for development