# SupportFlow AI

SupportFlow AI is a portfolio-grade SaaS product concept for AI-first customer support teams. The product combines a support inbox, knowledge base management, grounded AI assistance, confidence-aware escalation, and admin analytics in a modular monolith architecture.

## Product Overview

The core product is designed for startups and small businesses that need:

- an AI assistant grounded in internal docs, FAQs, and help center content
- agent reply suggestions with citations and confidence scoring
- a unified inbox for support conversations
- a knowledge base that can be maintained and audited
- workspace-level admin settings, team roles, and future billing hooks

## Architecture

The repository is structured as a pnpm workspace:

```text
supportflow-ai/
  apps/
    api/   # NestJS API, Prisma schema, seed scaffolding
    web/   # Next.js App Router frontend
  packages/
    types/ # shared domain types and enums
```

Architecture principles:

- modular monolith over microservices
- PostgreSQL as the system of record
- Prisma for persistence and schema management
- NestJS modules split by domain: auth, workspaces, knowledge-base, conversations, ai, analytics, settings
- Next.js App Router with clear separation between marketing, auth, and app surfaces
- background job boundary reserved for ingestion and embedding workflows
- audit logging included as a first-class domain

## Stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS v4
- Backend: NestJS, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Auth: secure email/password flow scaffold with roles
- AI: OpenAI-compatible service abstraction scaffold
- Optional infrastructure: Redis / queues reserved for ingestion and async AI workflows

## Current State

This first scaffold includes:

- repo and workspace structure
- Prisma schema proposal implemented in `schema.prisma`
- backend module and route skeletons
- Prisma-backed service implementations for dashboard, inbox, knowledge, settings, and AI routes
- frontend page map and premium first-pass UI shells
- typed frontend API client with mock fallback when the API is offline
- realistic seed script for a demo workspace, members, knowledge, and conversations

Not implemented yet:

- real auth persistence
- file upload/storage pipeline
- retrieval, embeddings, and real AI provider integration
- create/update forms wired end-to-end on the frontend
- auth guards, session handling, and password hashing

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Add environment variables:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/supportflow_ai
```

3. Generate Prisma client:

```bash
pnpm db:generate
```

4. Run migrations:

```bash
pnpm db:migrate
```

5. Seed demo data:

```bash
pnpm db:seed
```

6. Start the apps:

```bash
pnpm dev
```

Expected local ports:

- `apps/web`: Next.js default dev port
- `apps/api`: `4000`

## Tradeoffs

- The frontend can fall back to local mock responses when the API is offline so UI work can continue without blocking on local infrastructure.
- The frontend prioritizes premium structure and product credibility over generic starter UI.
- Shared types are intentionally light to avoid premature coupling between Nest DTOs and frontend state models.

## Future Improvements

- implement secure password hashing, sessions, JWT/refresh flow, and workspace invitations
- connect ingestion pipeline with queue workers and document parsing
- add embeddings/vector retrieval and configurable AI providers
- replace fallback-only flows with full mutation forms and optimistic updates
- add tests for core service modules and critical UI flows
