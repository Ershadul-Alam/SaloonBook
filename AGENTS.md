<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project Guide

## What this project is

- The repository is named `saloonbook` and is intended for a salon-booking website.
- The home page is still the default Create Next App landing page. Better Auth is configured for email/password authentication with MongoDB persistence, and a sign-up page and auth API handler are present. Booking flows and booking-related backend integrations are not in place yet. Do not assume they exist; inspect the code and ask before choosing significant product or architecture details.
- This is a JavaScript project using Next.js 16, React 19, and Tailwind CSS 4. Use the existing App Router structure under `src/app/`.
- `src/app/page.js` is the home page, `src/app/layout.js` provides the shared HTML layout and metadata, and `src/app/globals.css` imports Tailwind and defines global styles and theme variables.
- `src/lib/auth.js` configures Better Auth with the `@better-auth/mongo-adapter` and MongoDB's `MongoClient`. The MongoDB connection string is read from the `DB_URI` environment variable; keep its value in an untracked local `.env` file or deployment environment, never in source control.
- `src/lib/auth-client.js` creates the Better Auth browser client. `src/app/api/auth/[...all]/route.js` exposes the Better Auth GET and POST handlers. The sign-up UI is in `src/app/(auth)/signup/page.jsx`.
- Keep Better Auth server configuration and MongoDB access in server-only code. Use the existing auth client for browser-side auth calls, and do not use the auth database as a substitute for a booking data model.
- `public/` contains static assets. Keep new assets there when they need to be served directly.
- The project uses npm. Available commands are `npm run dev` (development server), `npm run build` (production build), `npm run start` (serve a production build), and `npm run lint` (ESLint). No test script or test suite is currently configured.
- The Next.js configuration enables the React Compiler and configures Tailwind's Turbopack CSS loader. Preserve this setup unless a change requires otherwise.

## Website colors

Use this palette consistently across the whole website; do not introduce additional UI colors or arbitrary Tailwind color classes.

| Name | Hex | Use |
| --- | --- | --- |
| Espresso | `#2B211E` | Main text, dark surfaces, and strong contrast |
| Mauve | `#9B5963` | Primary actions, links, and selected states |
| Blush | `#D9A6A1` | Soft accents and subtle highlights |
| Ivory | `#FFF8F1` | Main page and card backgrounds |
| Sage | `#7B8A72` | Secondary accents and positive states |

Define or update the palette as named CSS custom properties in `src/app/globals.css` and reuse those variables throughout the app. Use accessible foreground/background combinations; the palette does not override readable contrast. Do not use extra colors for decoration, gradients, or one-off components.

## Code and implementation guidance

- Keep code simple, readable, and beginner-friendly. Prefer clear names, small components, straightforward control flow, and familiar JavaScript over clever abstractions or unnecessary dependencies.
- Follow the existing JavaScript and App Router conventions. Add `"use client"` only when a component needs browser-side interactivity or React client features.
- Reuse existing styles, components, and dependencies where practical. Avoid duplicating logic or adding packages for small tasks.
- Keep changes focused on the request, and keep the layout responsive and accessible (semantic HTML, labels for form fields, keyboard-friendly controls, and visible focus states).
- Update this guide when the project structure, scripts, stack, or design system materially changes. Inspect the relevant files and current installed Next.js documentation before changing Next.js APIs; this project may not follow familiar Next.js conventions.
