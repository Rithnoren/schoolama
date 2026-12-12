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

Students and teachers use the PostgreSQL database. Other dashboard features
still use mock data. The Prisma contract defines the database schema; the
student and teacher APIs use parameterized PostgreSQL queries and transactions.

## Prisma schema

The real schema is the Prisma contract: [src/prisma/contract.prisma](./src/prisma/contract.prisma).
After editing it, run `npm run contract:emit`, then `npx prisma db update` to
apply the change to your local database. Connection settings live in `.env`
(`DATABASE_URL`, PostgreSQL 18+, gitignored). Keep the diagram above in sync with
the contract when tables change.

The Docker Compose PostgreSQL service exposes port 5430 on localhost and stores
its data in a Docker volume, not in `postgres-data/`. Do not edit or copy live
database files; use PostgreSQL tools such as `pg_dump` for backups.

Student and teacher profiles do not create login accounts. Create a teacher
first; creating a new class while adding a student requires its grade, capacity
and supervising teacher. Teacher class assignments refer to existing classes.
Deleting a teacher who supervises a class is rejected.

**Local development only:** the student and teacher APIs are unauthenticated.
Compose binds the app and PostgreSQL ports to localhost, but this is not a
substitute for authentication or authorization. Do not expose this setup to
untrusted networks or use real personal data.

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

For Docker, copy `.env.example` to `.env` and set `POSTGRES_USER`,
`POSTGRES_PASSWORD`, and `POSTGRES_DB`. Use URL-safe characters in the password,
and set `DATABASE_URL` to the same credentials on `localhost:5430` for commands
run on the host. Existing volumes retain their original credentials.

```powershell
docker compose up -d --build
npm install
npx prisma db update
npx prisma db verify
```

Open [http://localhost:3000](http://localhost:3000). `db update` creates the
tables on a new local database; preview changes first with
`npx prisma db update --dry-run`. Run Prisma commands on the host from the
project folder; the production app image contains only runtime files. The
update does not create data or migration files.

Alternatively, install dependencies and start the app on the host with a
PostgreSQL database already running:

```bash
npm install
npm run dev
```

Run `npx prisma db update` once against a new development database before using
the student or teacher pages.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm start` — serve the production build
- `npm run lint` — run ESLint

Pages and layouts live in `src/app`.
