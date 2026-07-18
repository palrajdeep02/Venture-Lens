# Venture Lens — AI Business Feasibility Evaluator

Venture Lens is a full-stack Next.js web application designed to evaluate the viability and feasibility of business ideas. Leveraging the Vercel AI SDK and structured LLM outputs, it performs target-market audits, maps competitive dynamics, outlines risks, recommends mitigation plans, and generates a feasibility rating display.

---

## 1. Value Proposition (Not Just Another CRUD App)

While Venture Lens contains registry CRUD capabilities (creating, viewing, and purging logs), **its core value is the automated AI business feasibility engine**. The CRUD actions exist purely to support storing, filtering, and deleting structured analytical records.

The system features:
- **Intake Variable Controls**: Users submit business ideas, target markets, audience demographics, and capital budgets.
- **Dynamic Aperture Focus Dial**: Visually displays feasibility ratings using responsive concentric SVG arc configurations based on the calculated rating scores.
- **Checklist Generation**: Synthesizes top business risks and pairs them directly with concrete mitigation counter-measures.

---

## 2. Architecture & Tech Stack

```
                     ┌──────────────────┐
                     │   Next.js Client │
                     └────────┬─────────┘
                              │ HTTPS Request / Session Cookie
                              ▼
                     ┌──────────────────┐
                     │ Next.js App Router
                     └────────┬─────────┘
                              │
            ┌─────────────────┴─────────────────┐
            ▼                                   ▼
  ┌──────────────────┐                ┌──────────────────┐
  │   Drizzle ORM    │                │  Vercel AI SDK   │
  └────────┬─────────┘                └────────┬─────────┘
           │ TCP Client                        │ HTTP POST
           ▼                                   ▼
  ┌──────────────────┐                ┌──────────────────┐
  │  Neon Postgres   │                │   Groq Engine    │
  └──────────────────┘                │(Llama-3.3-70b-v) │
                                      └────────┬─────────┘
                                               │ Fallback
                                               ▼
                                      ┌──────────────────┐
                                      │    OpenAI API    │
                                      │  (GPT-4o-mini)   │
                                      └──────────────────┘
```

- **Framework**: Next.js 16 (App Router, Server Components, Route Handlers)
- **Database**: Serverless PostgreSQL via **Neon**
- **ORM**: **Drizzle ORM** (parameterized queries, typescript schema relations)
- **Auth**: **NextAuth.js** (Credentials Provider, JWT Session Strategy)
- **AI Core**: **Vercel AI SDK** (`generateObject` with Zod schemas for structured responses)
- **AI Providers**: **Groq** (`llama-3.3-70b-versatile`) with automatic fallback to **OpenAI** (`gpt-4o-mini`)
- **Styling**: Tailwind CSS + custom **"Instrument Panel"** design variables (dark navy base, brass accents, steel border scales)

---

## 3. Local Installation & Setup

### Prerequisites
- Node.js 18.x or 20.x or higher
- A Neon PostgreSQL account and database instance
- A Groq API Key and/or an OpenAI API Key

### Step 1: Clone and Install Dependencies
```bash
# Install dependencies
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill out the variables in `.env.local`:
- `DATABASE_URL`: Your serverless Neon connection string.
- `NEXTAUTH_SECRET`: A secure 32-character string.
- `NEXTAUTH_URL`: `http://localhost:3000` (in development).
- `GROQ_API_KEY`: Your Groq console API key.
- `OPENAI_API_KEY`: Your OpenAI API key (optional fallback).

### Step 3: Run Database Migrations
Drizzle Kit reads `drizzle.config.ts` and pushes schemas directly:
```bash
# Push schema structure directly to Neon Postgres
npx drizzle-kit push
```

### Step 4: Run the Test Suite
Ensure the test suite compiles and runs cleanly:
```bash
npm run test
```

### Step 5: Start the Development Server
```bash
# Spin up local development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 4. Security & Scaling Considerations

### Security Implementations
1. **Parameterized Queries**: All database queries are executed through Drizzle ORM which parameters-injects values to protect against SQL injections.
2. **Server-Side Session Verification**: Custom API route endpoints (`/api/reports/*`) query current sessions server-side using NextAuth `getServerSession` and filter database queries strictly to `userId = session.user.id`. No user IDs are trusted from client payloads.
3. **Input Sanitization**: Client form inputs are validated using Zod schemas on both client and server boundaries, and text fields are sanitized to remove `<script>` elements to prevent XSS.
4. **Rate Limiting**: To mitigate cost spikes and resource abuse, an in-memory rate limiter limits evaluation requests to 5 report generations per user every 10 minutes, returning `429 Too Many Requests`.

### Real-World Scaling Recommendations
1. **Asynchronous Background Processing**: To prevent long-running AI API requests from blocking server threads, migrate report generations to a background worker queue (e.g. BullMQ, Ingest). The user creates a job record, receives a job UUID, and polls a status endpoint or awaits a WebSocket completion event.
2. **Result Caching**: Cache report outputs in an in-memory database (e.g. Upstash Redis) using normalized hash keys of the `ideaText + market + audience` inputs to prevent redundant LLM invocations and costs.
3. **Distributed Rate Limiting**: Move the in-memory rate limiter to a shared Redis instance to enforce consistent rate limits across multiple horizontally scaled serverless server workers.
4. **Neon Connection Pooling**: Use Neon's serverless transaction pooler connection endpoint (`-pooler` suffix in URL) to manage database connections efficiently under high concurrent serverless request loads.

## The website is deployed here
https://venture-lens-six.vercel.app/