# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup         # First-time setup: install, generate Prisma client, run migrations
npm run dev           # Start dev server with Turbopack (localhost:3000)
npm run build         # Production build
npm run lint          # ESLint
npm run test          # Vitest
```

```bash
npx prisma generate        # Regenerate Prisma client after schema changes
npx prisma migrate dev     # Apply new migrations
npx prisma studio          # Open DB browser at localhost:5555
npm run db:reset           # Destructive: reset database
```

## Architecture Overview

UIGen is an AI-powered React component generator with live preview. Users describe a UI, Claude generates files into a virtual file system, and the result is previewed in a sandboxed iframe.

### Virtual File System (`src/lib/file-system.ts`)

The core abstraction. All generated files live in-memory — nothing is written to disk. The `VirtualFileSystem` class supports create/update/delete/rename, serializes to JSON for database persistence, and normalizes all paths (leading slash, no trailing slash).

### AI Integration (`src/app/api/chat/route.ts`)

Uses Vercel AI SDK `streamText()` with two tools:
- **`str_replace_editor`** (`src/lib/tools/str-replace.ts`): `create`, `str_replace`, `insert`, `view` — the primary way Claude modifies files
- **`file_manager`** (`src/lib/tools/file-manager.ts`): `rename`, `delete`

Tool calls stream back to the client where `FileSystemContext` applies them to the in-memory VFS. If `ANTHROPIC_API_KEY` is empty, a `MockLanguageModel` (`src/lib/provider.ts`) is used instead.

### State Management (Context)

Two contexts wrap the app:
- **`FileSystemContext`** (`src/lib/contexts/file-system-context.tsx`): Holds the `VirtualFileSystem` instance, processes incoming tool calls, tracks selected file for the editor.
- **`ChatContext`** (`src/lib/contexts/chat-context.tsx`): Wraps `useChat()` from `@ai-sdk/react`, serializes current VFS state into each API request, forwards tool results to `FileSystemContext`.

### Live Preview (`src/components/preview/PreviewFrame.tsx`)

Renders generated components in a sandboxed iframe. `src/lib/transform/jsx-transformer.ts` uses Babel to transpile JSX and builds an import map for relative imports. Tailwind CSS is injected via CDN. Auto-detects entry point (`App.jsx`, `App.tsx`, `index.jsx`, `index.tsx`).

### Authentication (`src/lib/auth.ts`, `src/middleware.ts`)

JWT sessions via `jose`, stored in httpOnly cookies (7-day expiry). Middleware protects `/api/projects` and `/api/filesystem`. Anonymous users can generate components without signing in — work is tracked in `sessionStorage` and migrated to a project on sign-up/sign-in.

### Database (Prisma + SQLite)

The database schema is defined in `prisma/schema.prisma`. Reference it anytime you need to understand the structure of data stored in the database.

- **User**: `id`, `email`, `password` (bcrypt hashed)
- **Project**: `id`, `name`, `userId` (nullable), `messages` (JSON string), `data` (JSON string)

Projects store full chat history and serialized VFS state. `userId` is nullable to support anonymous projects.

### Routing

- `/` — Landing page; redirects authenticated users to their first project
- `/[projectId]` — Main workspace (chat + preview/editor)
- `/api/chat` — Streaming POST endpoint for AI generation

### UI Layout (`src/app/main-content.tsx`)

`react-resizable-panels` splits the view:
- Left (35%): Chat interface
- Right (65%): Toggle between Preview (iframe) and Code (file tree + Monaco editor)

## Environment Variables

```
ANTHROPIC_API_KEY    # Required for real AI; empty = mock provider
JWT_SECRET           # Defaults to "development-secret-key" if unset
NODE_ENV             # Set to "production" for secure cookie flag
```


## Coding Style

- Use comments sparingly. Only comment complex code.

## Key Conventions

- The AI always creates `/App.jsx` as the component entry point.
- Non-library imports use the `@/` path alias (maps to `src/`).
- Tailwind CSS only — no inline styles. Use complete class names (no dynamic string concatenation).
- `node-compat.cjs` is required at startup via `NODE_OPTIONS` to patch Node.js globals needed by dependencies.
