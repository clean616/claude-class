# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server with Turbopack (port 3000)
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run all Vitest tests
npm run setup        # Install deps + generate Prisma client + run migrations
npm run db:reset     # Reset SQLite database
```

Run a single test file:
```bash
npx vitest run src/lib/transform/__tests__/jsx-transformer.test.ts
```

## Environment

Requires `ANTHROPIC_API_KEY` in `.env`. If missing, the app falls back to `MockLanguageModel` (generates static counter/form/card examples instead of calling Claude).

## Architecture

UIGen is a Next.js 15 (App Router) AI-powered React component generator. Users describe components in chat; Claude generates code that is stored in a virtual file system and rendered live in an iframe.

### Key Data Flow

1. User submits chat message → `/api/chat` (POST)
2. Claude (claude-haiku-4-5) responds using two tools: `str_replace_editor` (create/edit files) and `file_manager` (rename/delete files)
3. Tool calls stream back to the client and are handled by `FileSystemProvider`
4. Virtual FS updates → JSX Transformer converts JSX to runnable HTML → `PreviewFrame` renders in iframe
5. If authenticated, project (messages + FS snapshot) is saved to SQLite via Prisma

### Virtual File System

`/src/lib/file-system.ts` — `VirtualFileSystem` class. All files live in memory; nothing is written to disk. The FS is serialized to JSON and stored in the `Project.data` column in the DB for persistence.

### State Management

Two React contexts handle all shared state:
- `ChatProvider` (`/src/lib/contexts/chat-context.tsx`) — messages, input, submission to `/api/chat`
- `FileSystemProvider` (`/src/lib/contexts/file-system-context.tsx`) — virtual FS state, tool call handlers that update it

### AI Tool Handlers

Tool call results arrive as streaming chunks in the chat API response. `file-system-context.tsx` processes `tool_result` events, calling the corresponding FS methods. The tool schemas are defined in:
- `/src/lib/tools/str-replace.ts` — `view`, `create`, `str_replace` operations
- `/src/lib/tools/file-manager.ts` — `rename`, `delete` operations

### Authentication

JWT (HS256) in HTTP-only cookies, 7-day expiry, bcrypt password hashing. All auth logic is in server actions at `/src/actions/index.ts`. Anonymous users can work without an account; `anon-work-tracker.ts` uses localStorage to associate anonymous work with a session so it can be saved on sign-up.

### JSX Transform

`/src/lib/transform/jsx-transformer.ts` converts generated JSX files into a self-contained HTML blob that the `PreviewFrame` iframe can render. This includes inlining Babel standalone, React/ReactDOM CDN links, and resolving inter-file imports.

### API Route

`/src/app/api/chat/route.ts` — the sole backend endpoint. Handles system prompt construction (with Anthropic ephemeral caching), tool definitions, streaming responses, and project persistence.

## Project Structure

```
src/
├── app/
│   ├── page.tsx                 # Home: redirects authenticated users to latest project
│   ├── main-content.tsx         # Resizable two-panel layout (chat | preview+code)
│   ├── [projectId]/page.tsx     # Project page
│   └── api/chat/route.ts        # Core AI endpoint
├── actions/                     # Server actions (auth, project CRUD)
├── components/
│   ├── ui/                      # Radix UI wrappers
│   ├── auth/                    # SignInForm, SignUpForm, AuthDialog
│   ├── chat/                    # ChatInterface, MessageList, MessageInput
│   ├── editor/                  # FileTree, CodeEditor (Monaco)
│   └── preview/                 # PreviewFrame (iframe)
├── lib/
│   ├── file-system.ts           # VirtualFileSystem class
│   ├── provider.ts              # Claude API provider + MockLanguageModel fallback
│   ├── auth.ts                  # JWT session management
│   ├── contexts/                # Chat and FileSystem React contexts
│   ├── tools/                   # Claude tool definitions
│   ├── transform/               # JSX → runnable HTML transformer
│   └── prompts/generation.tsx   # System prompt for Claude
└── hooks/use-auth.ts
```

## Code Style

Use comments sparingly. Only comment complex or non-obvious code.

## Tech Stack

- **Next.js 15** (App Router), **React 19**, **TypeScript**, **Tailwind CSS v4**
- **Prisma** with **SQLite** (`prisma/schema.prisma` — `User` and `Project` models; reference this file anytime you need to understand the structure of data stored in the database)
- **Anthropic Claude** via `@ai-sdk/anthropic` + Vercel AI SDK streaming
- **Monaco Editor** for code editing
- **Vitest** + **jsdom** + **React Testing Library** for tests
- Path alias: `@/*` → `src/*`
