# AgriCarbon (EcoScope)

Web app that estimates the carbon footprint of an agricultural operation, compares a baseline vs a project scenario, and turns the results into printable reports.

**Live demo:** [carbon-gold.vercel.app](https://carbon-gold.vercel.app)

## What it does

Farmers and agricultural businesses enter data about land, energy, fuels, fertilizers, and practices. The app:

- Calculates emissions using activity × emission-factor formulas, grouped by GHG Protocol Scope 1 and Scope 2
- Compares a **baseline** with a **project** scenario (for example no-till, cover crops, renewable electricity)
- Estimates potential carbon-credit revenue from the difference in tCO2e
- Saves reports per user and renders them as charts and printable documents

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS, Chart.js |
| Auth | JWT (`jsonwebtoken`), bcrypt, protected routes |
| API | Next.js App Router API routes, Zod validation |
| Database | PostgreSQL + Prisma |
| Deploy | Vercel |

## Architecture

```mermaid
flowchart LR
  User[Browser] --> UI[Next.js pages<br/>wizard, reports, auth]
  UI --> API[API routes]
  API --> Auth[JWT + bcrypt]
  API --> Calc[Emission calculator]
  API --> DB[(PostgreSQL via Prisma)]
  UI --> Charts[Chart.js + printable reports]
```

**Main pieces**

- `src/app/wizard` — multi-step form for farm / energy / input data
- `src/lib/calc.ts` — emission calculation and scenario comparison
- `src/app/api/auth/*` — register, login, password reset
- `src/app/api/reports/*` — persist and load reports
- `prisma/schema.prisma` — `User`, `Report`, `ResetToken`

## Run locally

```bash
npm install
cp .env.example .env   # or create .env with the variables below
npx prisma generate
npx prisma db push
npm run dev
```

### Environment variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/agricarbon
JWT_SECRET=replace-me
NEXTAUTH_SECRET=replace-me
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

Open [http://localhost:3000](http://localhost:3000).

## What a recruiter should look at

- End-to-end product: UI, auth, persistence, and deployment
- Domain logic isolated in `src/lib/calc.ts` instead of being mixed into the pages
- JWT auth with hashed passwords and protected routes
- Reports stored as JSON payloads so the form can evolve without schema churn
