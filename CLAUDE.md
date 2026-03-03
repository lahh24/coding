# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface, Claude AI generates React+Tailwind code via structured tools, and a sandboxed iframe renders the result in real time.

## Commands

```bash
npm run dev          # Start dev server (Next.js 15 + Turbopack) on http://localhost:3000
npm run build        # Production build
npm run lint         # ESLint
npm test             # Run all tests (Vitest)
npx vitest run src/lib/__tests__/file-system.test.ts  # Run a single test file
npx prisma generate  # Generate Prisma client (required after schema changes)
npx prisma migrate dev  # Run database migrations
npm run setup        # Full setup: install + prisma generate + migrate
```

All dev/build/start scripts use `cross-env NODE_OPTIONS="--require ./node-compat.cjs"` to fix Node.js 25+ SSR compatibility (removes broken localStorage/sessionStorage globals during server-side rendering).

## Tech Stack

- **Next.js 15** (App Router), **React 19**, **TypeScript** (strict mode)
- **Tailwind CSS v4** with CSS variable theming
- **Prisma** with SQLite (dev database at `prisma/dev.db`)
- **Vercel AI SDK** + `@ai-sdk/anthropic` (Claude Haiku 4.5 for generation)
- **Monaco Editor** for code display, **Babel standalone** for JSX→JS transform
- **shadcn/ui** (Radix UI + Tailwind) for UI components
- **Vitest** + React Testing Library + jsdom for testing

## Architecture

### Core Data Flow

1. User sends message → ChatContext (`useChat` hook) → `/api/chat` route
2. API streams response from Claude (or MockLanguageModel if no API key)
3. Claude uses two tools: `str_replace_editor` (edit files) and `file_manager` (create/delete/rename)
4. Tool calls update the **VirtualFileSystem** via FileSystemContext
5. PreviewFrame detects changes → Babel transforms JSX → renders in sandboxed iframe
6. For authenticated users, messages + file system state are persisted to Prisma as JSON

### Virtual File System (`src/lib/file-system.ts`)

Central abstraction — an in-memory file tree (no disk I/O). Supports CRUD, recursive rename/move, and serialization for database persistence. The AI's tool calls and the preview system both operate on this same structure. Entry point is always `/App.jsx`.

### Key Directories

- `src/app/` — Next.js App Router pages. `[projectId]/page.tsx` loads a saved project; root `page.tsx` redirects authenticated users to their latest project.
- `src/app/api/chat/route.ts` — Streaming AI endpoint. Uses prompt caching, saves state to Prisma after completion.
- `src/lib/contexts/` — Two React contexts: **ChatContext** (AI chat state) and **FileSystemContext** (virtual file system + tool call handling).
- `src/lib/transform/jsx-transformer.ts` — Babel-based JSX→JS transform, import map generation (esm.sh CDN for React 19), and preview HTML assembly.
- `src/lib/prompts/generation.tsx` — System prompt instructing Claude to generate React+Tailwind components using the virtual FS tools.
- `src/lib/auth.ts` — JWT auth (jose), httpOnly cookies, 7-day sessions. Server-only module.
- `src/actions/` — Server actions for auth (signUp/signIn/signOut) and project CRUD.
- `src/components/chat/` — Chat UI: MessageList, MessageInput, MarkdownRenderer.
- `src/components/editor/` — CodeEditor (Monaco), FileTree.
- `src/components/preview/` — PreviewFrame (sandboxed iframe with Babel transform).
- `src/components/ui/` — shadcn/ui primitives.

### Mock Mode

When `ANTHROPIC_API_KEY` is not set in `.env`, the app falls back to a `MockLanguageModel` (`src/lib/provider.ts`) that returns static component code. Max steps: 4 (mock) vs 40 (real API).

### Auth & Anonymous Work

Anonymous users can generate components; their work is tracked in sessionStorage (`src/lib/anon-work-tracker.ts`). On sign-up/sign-in, anonymous work converts to a persistent project.

### Database Schema

Two models: **User** (email, bcrypt password, projects) and **Project** (name, messages as JSON string, data as JSON file system snapshot). Projects cascade-delete with users. Anonymous projects have nullable userId.

## Path Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json). Prisma client is generated to `src/generated/prisma/`.

## Testing

Tests live in `__tests__/` subdirectories next to source files. Tests use jsdom environment, vi.mock for context/component mocking, and @testing-library/user-event for interactions.
