---
name: dashboard-ui
description: Build and update the Next.js dashboard UI in this project. Use for dashboard pages, cards, charts, tables, responsive layouts, Tailwind styling, and TypeScript React components.
---

# Dashboard UI

Use this skill when working on the dashboard application in this repository.

## Project stack

- Next.js App Router
- React 19
- TypeScript
- Tailwind CSS
- ESLint
- Recharts is the preferred chart library when chart requirements do not need another library

## Project conventions

- Keep components reusable and colocate dashboard components under `src/components`.
- Import project components and modules through the `@/` alias.
- Use typed component props and avoid `any`.
- Prefer server components by default. Add `"use client"` only for components that use hooks, browser APIs, or interactive chart/event behavior.
- Keep mock data local to the component or in a clearly named mock-data module until an API exists.
- Do not introduce an API, database, or chart library dependency unless the task requires it.
- Preserve existing route structure and dashboard naming.

## Dashboard layout

The admin dashboard follows this structure:

1. A top summary-card grid.
2. A middle analytics or chart section.
3. A bottom section with primary content on the left and secondary content on the right.

Use responsive Tailwind layouts:

- Start with mobile-friendly stacking.
- Use `md:` for medium-screen column layouts.
- Use `lg:` for desktop split layouts.
- Test the layout against narrow and wide viewport widths.

## Component patterns

Use small components with clear responsibilities. Extract repeated chart configuration, card markup, or data formatting into reusable components.

Example card prop pattern:

```tsx
type DashboardCardProps = {
  title: string;
  value: string;
  className?: string;
};

export default function DashboardCard({
  title,
  value,
  className = "",
}: DashboardCardProps) {
  return (
    <article className={`rounded-2xl p-4 ${className}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="mt-3 text-sm text-slate-600">{title}</p>
    </article>
  );
}
```

## Chart components

When adding Recharts:

- Put chart markup in a dedicated component.
- Use `ResponsiveContainer` for width responsiveness.
- Define typed input data.
- Label axes and provide accessible text when the chart conveys important information.
- Keep a compact tooltip and legend unless the design specifically requires more detail.
- Use Tailwind classes around chart containers for sizing and spacing.

Example:

```tsx
"use client";

import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartPoint = {
  name: string;
  value: number;
};

export default function DashboardChart({ data }: { data: ChartPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

## Styling

- Follow the existing Tailwind and color conventions.
- Keep spacing and border-radius consistent.
- Avoid inline styles unless a third-party chart API requires them.
- Do not add global CSS for a one-component change.
- Preserve readable contrast and visible focus states.

## JSX comments

Inside JSX, use:

```tsx
{/* Section label */}
```

Use ordinary code comments outside JSX.

## Implementation workflow

1. Inspect the target page and nearby components.
2. Reuse existing components and patterns.
3. Make the smallest complete change for the requested dashboard behavior.
4. Keep mock data separate from presentational markup when practical.
5. Run lint and build validation:

```powershell
npm run lint
npm run build
```

For a focused UI check, also start the app and verify the relevant route:

```powershell
npm run dev
```

Before finishing, confirm:

- The requested section is implemented.
- TypeScript types are valid.
- Mobile, tablet, and desktop layouts remain usable.
- Existing dashboard behavior is preserved.
- No unrelated files or dependencies were changed.
