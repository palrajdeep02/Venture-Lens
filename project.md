# Antigravity Build Prompt — Venture Lens (AI Business Feasibility Checker)

Paste this entire prompt into Antigravity as one build brief. Follow the steps in order; do not skip validation or security steps to save time.

---

## PROJECT OVERVIEW

Build a full-stack web application called **"Venture Lens"** — an AI-powered business feasibility checker. A logged-in user submits a business idea along with target market, target audience, and optional budget. The app calls an AI model to generate a structured feasibility report (score, market demand, competition analysis, risks, verdict). Reports are saved per-user and viewable in a dashboard/history list. This is NOT a to-do list or generic CRUD app — the core value is the AI-generated analysis, and CRUD operations exist only to support that (create/view/delete reports).

---

## TECH STACK (mandatory — do not substitute)

- **Framework:** Next.js 16 (App Router, TypeScript, Server Actions where appropriate)
- **Styling:** Tailwind CSS + shadcn/ui components
- **Database:** PostgreSQL (use Neon serverless Postgres)
- **ORM:** Drizzle ORM
- **Auth:** NextAuth.js (Credentials provider, JWT session strategy)
- **AI:** Vercel AI SDK, using `generateObject` with a Zod schema for structured output. Use Groq as the model provider (fast + free tier) — fallback to OpenAI if Groq key is unavailable.
- **Validation:** Zod on both client form and API route
- **Deployment target:** Vercel

---

## STEP 1 — Project Scaffolding

1. Initialize a new Next.js 16 project with TypeScript, App Router, Tailwind CSS enabled.
2. Set up ESLint + Prettier with sensible defaults.
3. Initialize shadcn/ui (`npx shadcn@latest init`), install these components: `button`, `card`, `input`, `label`, `textarea`, `select`, `dialog`, `badge`, `skeleton`, `form`, `toast`/`sonner`.
4. Initialize a git repository. Create `.env.example` with all required environment variables (do NOT commit real secrets):
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `GROQ_API_KEY`
5. Create folder structure:
   ```
   /app
     /(auth)/login/page.tsx
     /(auth)/signup/page.tsx
     /(dashboard)/dashboard/page.tsx
     /(dashboard)/reports/new/page.tsx
     /(dashboard)/reports/[id]/page.tsx
     /api/auth/[...nextauth]/route.ts
     /api/reports/route.ts
     /api/reports/[id]/route.ts
   /components (shadcn + custom)
   /lib
     db.ts
     auth.ts
     ai.ts
     validation.ts
   /db
     schema.ts
     migrate.ts
   ```

---

## STEP 2 — Database Setup (Drizzle + Neon Postgres)

1. Create a Neon Postgres project and get the connection string.
2. Install `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`, `postgres`.
3. Define schema in `/db/schema.ts`:

```ts
import { pgTable, uuid, varchar, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  ideaText: text("idea_text").notNull(),
  market: varchar("market", { length: 255 }).notNull(),
  audience: varchar("audience", { length: 255 }).notNull(),
  budget: varchar("budget", { length: 100 }),
  feasibilityScore: integer("feasibility_score").notNull(),
  marketDemand: text("market_demand").notNull(),
  competition: text("competition").notNull(),
  risks: jsonb("risks").notNull(), // array of { risk: string, mitigation: string }
  verdict: text("verdict").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

4. Configure `drizzle.config.ts` pointing to `DATABASE_URL`.
5. Run migration generation and push to Neon (`drizzle-kit generate` + `drizzle-kit push`).
6. Create `/lib/db.ts` exporting a singleton Drizzle client using the Neon HTTP driver.

---

## STEP 3 — Authentication (NextAuth, Credentials, JWT)

1. Install `next-auth`, `bcryptjs`.
2. Implement signup flow: a dedicated API route (`/api/signup`) that:
   - Validates input with Zod (email format, password min 8 chars).
   - Hashes password with bcrypt (salt rounds ≥ 10).
   - Inserts into `users` table.
   - Rejects duplicate emails with a clear error, not a raw DB error.
3. Configure NextAuth in `/lib/auth.ts` with Credentials provider:
   - `authorize()` looks up user by email, compares password hash with bcrypt.
   - Session strategy: `jwt`.
   - Include `user.id` in the JWT and session callback so it's available server-side.
4. Create `/app/(auth)/login/page.tsx` and `/app/(auth)/signup/page.tsx` using shadcn `Form` + `Input` + `Button`, client-side Zod validation matching server rules, toast on error.
5. Add middleware (`middleware.ts`) protecting all `/dashboard` and `/reports` routes — unauthenticated users redirect to `/login`.
6. Every server action/API route that touches `reports` MUST re-check `session.user.id` server-side and scope all queries with `WHERE user_id = session.user.id`. Never trust a client-supplied user ID.

---

## STEP 4 — AI Feasibility Engine

1. Install `ai` (Vercel AI SDK) and the Groq provider package.
2. Define a Zod schema in `/lib/ai.ts` for the structured AI output:

```ts
import { z } from "zod";

export const feasibilitySchema = z.object({
  feasibilityScore: z.number().min(0).max(100),
  marketDemand: z.string(),
  competition: z.string(),
  risks: z.array(z.object({
    risk: z.string(),
    mitigation: z.string(),
  })).min(1).max(5),
  verdict: z.string(),
});
```

3. Write the AI prompt (system + user) exactly as follows:

**System prompt:**
```
You are a pragmatic startup analyst. Given a business idea, target market, target audience, and optional budget, produce an honest, critical feasibility assessment. Do not be overly optimistic — flag real risks. Base your reasoning on general market logic, competitive dynamics, and audience fit. Be specific to the idea given, not generic. Always return valid structured data matching the required schema.
```

**User prompt template:**
```
Business idea: {ideaText}
Target market/location: {market}
Target audience: {audience}
Budget range (if provided): {budget}

Assess this idea's feasibility. Provide:
1. A feasibility score from 0-100 (0 = not feasible, 100 = highly feasible)
2. A market demand assessment (2-3 sentences)
3. A competition landscape analysis (2-3 sentences, name plausible competitor types if not specific companies)
4. 3-5 top risks, each with a concrete mitigation suggestion
5. A short verdict summary (2-3 sentences) stating whether to pursue, pivot, or reconsider
```

4. Implement the call using `generateObject`:

```ts
import { generateObject } from "ai";
import { groq } from "@ai-sdk/groq";
import { feasibilitySchema } from "@/lib/ai";

const result = await generateObject({
  model: groq("llama-3.3-70b-versatile"),
  schema: feasibilitySchema,
  system: SYSTEM_PROMPT,
  prompt: USER_PROMPT,
});
```

5. Wrap the call in try/catch; on failure return a clean 502 error with a user-facing message ("Analysis failed, please try again") — never leak raw provider errors to the client.

---

## STEP 5 — API Routes

**`POST /api/reports`**
- Auth check (reject 401 if no session).
- Validate body with Zod (`ideaText` min 20 chars max 2000, `market` and `audience` required, `budget` optional).
- Sanitize text inputs (strip script tags / trim whitespace) before storing or sending to the AI.
- Call AI engine, insert result + original inputs into `reports` scoped to `session.user.id`.
- Return created report.

**`GET /api/reports`**
- Auth check.
- Return all reports for `session.user.id`, ordered by `createdAt desc`.

**`GET /api/reports/[id]`**
- Auth check.
- Fetch report by id AND user_id (never by id alone) — return 404 if not owned by requester.

**`DELETE /api/reports/[id]`**
- Auth check.
- Delete only if `user_id` matches session — return 403 otherwise.

**Rate limiting:** add a simple in-memory (or Upstash Redis if time allows) rate limit of 5 report generations per user per 10 minutes on the POST route, to control AI cost/abuse. Return 429 with a clear message when exceeded.

---

## STEP 6 — Frontend Pages

**`/dashboard`**
- Fetch and list the user's reports as a responsive grid of shadcn `Card`s.
- Each card: idea snippet (truncated), feasibility score as a colored `Badge` (green ≥70, yellow 40–69, red <40), created date, "View" and "Delete" (with confirm `Dialog`) actions.
- "New Analysis" button linking to `/reports/new`.
- Empty state if no reports yet.

**`/reports/new`**
- Form: idea description (`Textarea`), market/location (`Input`), target audience (`Input`), budget range (`Select` or `Input`, optional).
- Client-side Zod validation matching server schema, inline error messages.
- On submit: show a loading skeleton/spinner (AI call takes a few seconds), then redirect to the new report's detail page.

**`/reports/[id]`**
- Render the structured report: score prominently (with a simple visual — e.g. a progress ring or colored badge), market demand section, competition section, risks list (each risk + mitigation as a bullet or mini-card), verdict summary.
- Back-to-dashboard link, delete button.

**Footer (required on every page):**
- Must display: your name, GitHub profile link, LinkedIn profile link. Implement as a shared `<Footer />` component in the root layout.

**Accessibility:** all form inputs have associated `<Label>`s, sufficient color contrast on score badges, buttons have accessible text (not icon-only without `aria-label`).

---

## STEP 7 — Security Hardening

- All SQL access goes through Drizzle (parameterized) — no raw string-interpolated queries.
- Zod validation on every input boundary (form + API route), rejecting unexpected fields.
- Passwords: bcrypt hashed, never logged, never returned in any API response.
- Sessions: httpOnly, secure cookies (NextAuth default) — confirm `NEXTAUTH_SECRET` is set.
- CSRF: rely on NextAuth's built-in CSRF protection for auth routes; for custom API routes, only accept requests from same-origin (default Next.js behavior) and require valid session JWT.
- Sanitize all user text before rendering (React escapes by default — avoid `dangerouslySetInnerHTML` entirely).
- Environment variables never exposed to client (no `NEXT_PUBLIC_` prefix on secrets).

---

## STEP 8 — Testing (lightweight, good-to-have)

- Add 2–3 unit tests (Vitest or Jest) for: Zod validation logic, and the feasibility score badge color logic.
- Add 1 basic integration test hitting `/api/reports` POST with a mocked AI response, confirming a 401 without auth and a 201 with valid session + input.
- Document in README that full E2E (Playwright) is a next step given time constraints — this is an honest, acceptable scope note for a 3-hour build.

---

## STEP 9 — README

Include:
1. Project overview + why it's not "just CRUD" (the AI analysis is the core value).
2. Setup instructions (env vars, migration commands, dev server).
3. Architecture diagram/description (Next.js → API routes → Drizzle → Neon; AI SDK → Groq).
4. **Security & Scaling Considerations** section (explicitly required by the assignment):
   - Security: input validation/sanitization, bcrypt hashing, scoped queries per user, rate limiting on AI endpoint.
   - Scaling: AI calls could be queued (e.g. via a job queue) under load; response caching for similar idea inputs to cut AI cost; DB connection pooling via Neon's serverless driver; move rate limiting to Redis/Upstash in production.
   - Error handling: AI provider failures degrade gracefully with a retry-able error, not a crash.

---

## STEP 10 — Deployment

1. Push repo to GitHub (public, name/GitHub/LinkedIn in footer already satisfies submission requirement).
2. Import project into Vercel, set all env vars from `.env.example` in Vercel project settings.
3. Confirm production build succeeds (`vercel --prod` or via dashboard).
4. Test the live deployment end-to-end: signup → login → new analysis → view report → delete report.
5. Confirm CI: Vercel's default Git-integration deploy-on-push counts as CI/CD for this assignment — document this in the README.

---

## FINAL CHECKLIST BEFORE SUBMISSION

- [ ] Signup/login works, sessions persist, protected routes redirect when logged out
- [ ] Creating a report calls AI and returns structured, well-formatted data (not raw JSON dumped on screen)
- [ ] Reports are scoped per-user (verify by testing with two accounts)
- [ ] Delete works and is confirmed via dialog
- [ ] Rate limiting triggers correctly after 5 requests
- [ ] Footer shows name + GitHub + LinkedIn on every page
- [ ] README has setup instructions + security/scaling section
- [ ] Live Vercel deployment works end-to-end
- [ ] GitHub repo is public and pushed with clean commit history