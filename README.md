# OMIX Status

Service health, uptime monitoring and incident communication platform for OMIX Digital Solutions.

## Features

- Public status dashboard with real-time service health
- 90-day uptime history
- Automated incident creation and resolution
- Scheduled maintenance windows
- Email subscriptions
- Admin dashboard for managing services, incidents, and maintenance
- SSRF-protected health checks
- Automatic monitoring via Vercel Cron

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Vercel account (for deployment)

### Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   - `DATABASE_URL` - PostgreSQL connection string
   - `JWT_SECRET` - Secret key for JWT authentication (min 32 chars)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Initial admin credentials
   - `CRON_SECRET` - Secret for cron endpoint authentication

3. **Generate Prisma client**
   ```bash
   npm run db:generate
   ```

4. **Create database tables**
   ```bash
   npm run db:push
   ```

5. **Seed database**
   ```bash
   npm run db:seed
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` for the public dashboard.
Visit `http://localhost:3000/admin` for the admin panel.

### Running Health Checks Locally

```bash
npm run monitor
```

## Deployment

### 1. Set Up Database

Create a PostgreSQL database (e.g., Vercel Postgres, Neon, or RDS).

### 2. Configure Vercel

1. Import the GitHub repository into Vercel
2. Add environment variables:
   - `DATABASE_URL` - PostgreSQL connection string
   - `JWT_SECRET` - Generate a secure 64+ char random string
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Initial admin credentials
   - `CRON_SECRET` - Generate a secure random string
   - `NEXT_PUBLIC_SITE_URL` - https://status.omixsystems.store

3. Set up Cron:
   - Vercel Dashboard → Project → Settings → Cron Jobs
   - Add: `*/1 * * * *` → `/api/cron/monitor`
   - Or configure via `vercel.json` (already included)

4. Deploy
   ```bash
   vercel
   ```

### 5. Create Admin User

After first deployment:

```bash
# Using the seed script with production credentials
ADMIN_EMAIL="admin@omixsystems.store" ADMIN_PASSWORD="strong-password" npm run db:seed
```

Or create via admin panel if you have database access.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── status/          # Public status API
│   │   ├── services/        # Public services API
│   │   ├── incidents/       # Public incidents API
│   │   ├── maintenance/     # Public maintenance API
│   │   ├── subscribe/       # Subscription API
│   │   ├── cron/            # Cron endpoint for monitoring
│   │   └── admin/           # Admin APIs
│   │       ├── services/
│   │       ├── incidents/
│   │       └── maintenance/
│   ├── admin/               # Admin dashboard
│   ├── history/             # Uptime history page
│   ├── subscribe/           # Subscription page
│   └── page.tsx             # Public status dashboard
├── components/
│   ├── status/              # Status dashboard components
│   └── ui/                  # UI primitives
├── lib/
│   ├── auth.ts              # Authentication
│   ├── monitoring.ts        # Health check logic
│   ├── prisma.ts            # Prisma client
│   ├── ssrf.ts              # SSRF protection
│   └── status-utils.ts      # Status calculation
prisma/
├── schema.prisma            # Database schema
└── seed.ts                  # Database seeding
scripts/
└── monitor.ts               # Standalone monitoring script
```

## Security

- **SSRF Protection**: Admin-configured URLs are validated to block private/loopback/cloud metadata IPs
- **Authentication**: JWT-based with bcrypt password hashing
- **Authorization**: Server-side checks on all admin routes
- **Secrets**: Environment-based, never in code

## Monitoring

- Default interval: 1 minute
- Failure threshold: 3 consecutive failures
- Recovery threshold: 2 consecutive successes
- Automatic incident creation on threshold breach
- Automatic incident resolution on recovery

## Adding Services

1. Go to `/admin/services`
2. Click "Add Service"
3. Configure:
   - Name and slug
   - Description
   - Monitoring URL (health endpoint)
   - HTTP method and expected status codes
   - Timeout and interval
4. Save

Services without a monitoring URL will show "Unknown" status.

## License

Private - OMIX Digital Solutions
