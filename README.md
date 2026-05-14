# Expense Tracker RBAC Admin

Production-oriented RBAC starter using Next.js App Router, TypeScript, Tailwind, shadcn-style components, Supabase Auth/Postgres/RLS, Server Actions, Zod, and TanStack Query.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Run `npm install`.
3. Apply `supabase/migrations/001_rbac_schema.sql` in Supabase SQL editor or with Supabase CLI.
4. Run `supabase/seeds/001_seed_rbac.sql`.
5. Create the first admin auth user with the no-service-role helper:

```bash
npm run seed:admin
```

The script uses normal Supabase signup with the publishable key and prints a SQL statement.

Use `admin@example.com` and `ChangeMe123!` for the defaults, or update `.env.local`.

6. Run the printed SQL in Supabase SQL Editor to attach that auth user to the Super Admin role.
7. Start the app:

```bash
npm run dev
```

## Environment

```bash
NEXT_PUBLIC_SUPABASE_URL=https://unxdkpqzxzlkslzukfdz.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_1fhsxwr6aC3S9zpAggjX9Q_9qzUmfks
DEMO_ADMIN_EMAIL=admin@example.com
DEMO_ADMIN_PASSWORD=ChangeMe123!
```

## User Creation Without Service Role

This project intentionally works without `SUPABASE_SERVICE_ROLE_KEY`.

Admin-created users use normal Supabase Auth signup with the publishable key, then the protected Server Action creates the matching profile and assigned role. If email confirmation is enabled in Supabase Auth, newly created users must confirm their email before they can log in.

Without a service role key, the app cannot force-confirm users or reset another user's password through the Supabase Admin API. Password changes should use Supabase's normal reset-password flow or the Supabase dashboard.

## Architecture

- `src/features/rbac`: permission constants, server guard, menu filtering.
- `src/features/*/actions`: permission-protected Server Actions.
- `src/app/(dashboard)/dashboard`: protected dashboard modules.
- `supabase/migrations`: schema, functions, RLS policies.
- `supabase/seeds`: default role and permissions.

Super Admin uses role slug `super-admin` and bypasses permission checks both in application helpers and PostgreSQL RLS helper functions.
