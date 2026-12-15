# Dashboard UI

A Next.js application using the App Router, TypeScript, and Tailwind CSS.

## Architecture and database diagram

One Eraser file holds both diagrams: [school-management-app.eraser.txt](./docs/diagrams/school-management-app.eraser.txt).
It has two blocks, separated by comments at the top of the file. In your
[Eraser workspace](https://app.eraser.io/workspace/OdtnPN30SevrFbbdIbVX), paste
each block into its own diagram-as-code block on one canvas: block 1 as a Flow
Chart (architecture) and block 2 as an Entity Relationship Diagram (database
schema, drawn as colored tables). Then draw a line from DATABASE to the schema.

[school-management-schema.svg](./docs/diagrams/school-management-schema.svg) is an
older export; replace it by exporting the updated diagram from Eraser.

Students, teachers, parents, application users, and their roles use PostgreSQL.
Clerk manages sign-in credentials and sessions; the database stores the Clerk
user link and application authorization role. Some academic dashboard features
still use mock data.

## Prisma schema

The real schema is the Prisma contract: [src/prisma/contract.prisma](./src/prisma/contract.prisma).
After editing it, run `npm run contract:emit`, then plan and apply a migration.
Connection settings live in `.env`
(`DATABASE_URL`, PostgreSQL 18+, gitignored). Keep the diagram above in sync with
the contract when tables change.

The Docker Compose PostgreSQL service exposes port 5430 on localhost and stores
its data in a Docker volume, not in `postgres-data/`. Do not edit or copy live
database files; use PostgreSQL tools such as `pg_dump` for backups.

Creating a student, teacher, or parent can create and link the corresponding
Clerk login account and database role. Public sign-up is disabled; administrators
create accounts from the user/profile forms. Administrators can reset passwords,
optionally require a password change on next login, and assign roles.

## Project structure

Features live in `src/modules/<feature>/`, which groups everything for one
feature in one place:

- `schemas.ts` - Zod validation, safe to import from server code
- `types.ts` - the feature's TypeScript types
- `components/` - the feature's forms and UI

`src/modules/students` and `src/modules/teachers` follow this layout. The other
features still use `src/app` and `src/components`, and move to modules as they
are connected to the database. Shared UI stays in `src/components`, shared
validation in `src/lib/schemas`, and database code in `src/prisma`.

## Getting started

Copy `.env.example` to `.env` and configure PostgreSQL plus a Clerk application:

- `DATABASE_URL`
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- Clerk redirect variables listed in `.env.example`

Use URL-safe characters in the database password. Never commit `.env` or Clerk
secret keys.

```powershell
docker compose up -d --build
npm install
npx prisma db migrate
npx prisma migration status
```

Open [http://localhost:3000](http://localhost:3000). `db migrate` applies the
checked-in migrations. Run Prisma commands on the host from the project folder;
the production image contains only runtime files.

Alternatively, install dependencies and start the app on the host with a
PostgreSQL database already running:

```bash
npm install
npm run dev
```

## Production deployment

For Vercel + Neon:

1. Create the Neon database and run the checked-in migrations using its
   `DATABASE_URL`.
2. Create a Clerk production instance.
3. Add the database and Clerk environment variables to Vercel.
4. Disable public Clerk registration or allow only administrator-created users.
5. Deploy from `main`.
6. Run `npm run build` before deployment and monitor Clerk/database request times.

Use a pooled/serverless-compatible Neon connection string for the deployed app.
Keep direct migration connections separate from the application connection when
the provider requires that distinction.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm start` — serve the production build
- `npm run lint` — run ESLint
- `npm run seed` — load development sample data into a disposable database

Pages and layouts live in `src/app`.
