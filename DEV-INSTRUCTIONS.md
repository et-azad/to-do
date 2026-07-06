---
description: "Local development environment, tools, packages, and coding conventions for the TaskFlow todo-app. SELF-MAINTAINING: When you discover new ports, URLs, environment variables, installed tools, or coding patterns during any task, append them to the appropriate section below."
---

# TaskFlow — Developer Instructions

> **Self-Maintaining Instruction**: If during any task you discover new service ports, local URLs, environment variables, installed CLI tools, or coding patterns that are NOT already listed here — **append them to the appropriate section below**. Keep entries concise and consistent with the existing format.

---

## Dev Environment

### Host OS

| Property | Value |
|---|---|
| OS | WSL2 — Linux 6.6.87.2-microsoft-standard-WSL2 (Ubuntu-based, confirmed) |
| Shell | bash (default in WSL2) |
| Architecture | x86\_64 |
| Path separator | `/` (inside WSL2) |
| Default line ending | LF |
| Git autocrlf | Not explicitly configured in `.git/config` — default (likely `false` in WSL2) |

### Local URLs

| Service | URL | Notes |
|---|---|---|
| Next.js dev server | http://localhost:3000 | Started with `npm run dev` |

### Environment Variables

No `.env` files or environment variables detected in this project. It is a fully client-side application with no server configuration required.

> _If environment variables are added in future, list them here (names only — never values)._

### Credential / Config Files

| File | Contents (summary) |
|---|---|
| None detected | This is a client-only app — no credentials, API keys, or connection strings |

### Native Run (no containers)

_Native execution only — no Docker, Podman, or Kubernetes detected._

| Process | Start command (bash/WSL2) | Stop |
|---|---|---|
| Dev server | `npm run dev` | `Ctrl+C` |
| Production server | `npm start` (after `npm run build`) | `Ctrl+C` |

### Required System Packages by OS

| OS | Packages |
|---|---|
| WSL2 (Ubuntu) — **confirmed** | Node.js 24.x (via nvm or nodejs package), npm 11.x (bundled) |
| macOS | Node.js 24.x via `brew install node` or `nvm install 24` |
| Debian/Ubuntu (native) | `curl -fsSL https://deb.nodesource.com/setup_24.x | sudo bash - && sudo apt install -y nodejs` |
| Windows (native) | Unknown — no `.bat` or PowerShell scripts present; confirm with team |

---

## Tools & Packages

### Language Runtimes

| Language | Version | Install method |
|---|---|---|
| Node.js | 24.12.0 (confirmed) | nvm / system package |
| TypeScript | 5.x | npm devDependency (`typescript` in `package.json`) |

### Package Managers

| Manager | Version | Notes |
|---|---|---|
| npm | 11.6.2 (confirmed) | Lockfile: `package-lock.json` — always use `npm install`, not `yarn` or `pnpm` |

### CLI Tools

| Tool | Version | Purpose | Install |
|---|---|---|---|
| Next.js CLI | 16.2.9 | `next dev`, `next build`, `next start` | `npx next` or via `npm run dev` |
| shadcn CLI | 4.12.0 | Add / update UI components | `npx shadcn add <component>` |
| ESLint | 9.x | Linting | `npm run lint` |
| TypeScript compiler | 5.x | Type checking | `npx tsc --noEmit` |

### Key npm Dependencies

| Package | Version | Purpose |
|---|---|---|
| `next` | 16.2.9 | Framework |
| `react` + `react-dom` | 19.2.4 | UI runtime |
| `@base-ui/react` | ^1.6.0 | Headless UI primitives (shadcn base-nova) |
| `@dnd-kit/core` | ^6.3.1 | Drag-and-drop (installed, not yet wired) |
| `@dnd-kit/sortable` | ^10.0.0 | Sortable DnD (installed, not yet wired) |
| `@dnd-kit/utilities` | ^3.2.2 | DnD utilities (installed, not yet wired) |
| `class-variance-authority` | ^0.7.1 | Component variant helper |
| `clsx` | ^2.1.1 | Class name builder |
| `date-fns` | ^4.4.0 | Date formatting and parsing |
| `framer-motion` | ^12.42.1 | Animations (installed, not yet used in source) |
| `lucide-react` | ^1.22.0 | Icon set |
| `shadcn` | ^4.12.0 | Component CLI |
| `tailwind-merge` | ^3.6.0 | Tailwind class deduplication |
| `tw-animate-css` | ^1.4.0 | CSS animation utilities for Tailwind |
| `tailwindcss` | ^4 | CSS framework |
| `@tailwindcss/postcss` | ^4 | PostCSS plugin for Tailwind v4 |

### Helper Scripts (in repo)

| Script | Purpose | Run command |
|---|---|---|
| `npm run dev` | Start Next.js development server with hot reload | bash |
| `npm run build` | Build production bundle + type-check | bash |
| `npm start` | Serve production build | bash |
| `npm run lint` | Run ESLint across the project | bash |

---

## Conventions

### Style Guides Enforced

- **TypeScript**: `strict: true` — enforced via `tsconfig.json`.
- **ESLint**: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript` — config in `eslint.config.mjs`.
- **Tailwind v4**: utility-first, custom tokens in `app/globals.css` `@theme inline {}` block.

### Linters / Formatters

| Tool | Config | Run command |
|---|---|---|
| ESLint 9 | `eslint.config.mjs` | `npm run lint` |
| TypeScript (`tsc`) | `tsconfig.json` | `npx tsc --noEmit` |
| Prettier | Not configured | _None detected — verify with team_ |

### Type Checking

| Tool | Strict? | Run command |
|---|---|---|
| TypeScript 5 | Yes (`"strict": true` in `tsconfig.json`) | `npx tsc --noEmit` or `npm run build` |

### Naming Conventions

| Construct | Convention | Example |
|---|---|---|
| React component files | `PascalCase.tsx` | `TodoItem.tsx` |
| Hook files | `kebab-case.ts`, prefix `use-` | `use-toast.ts` |
| Type/context files | `kebab-case.types.ts` / `.context.tsx` | `toast.types.ts` |
| Utility files | `kebab-case.ts` | `utils.ts` |
| React components (named export) | `PascalCase` | `export function TodoApp()` |
| React hooks (named export) | `camelCase` | `export function useToast()` |
| TypeScript interfaces | `PascalCase` | `interface TodoItemProps` |
| TypeScript union types | `PascalCase` | `type Priority = "high" / "medium" / "low"` |
| CSS custom utility classes | `kebab-case` | `.card-glass`, `.priority-high` |
| localStorage keys | `kebab-case` string literals | `"taskflow-todos"`, `"theme"` |
| TSConfig path alias | `@/` maps to repo root | `import { cn } from "@/lib/utils"` |

### Branching

- **Model**: Not established (single `main` branch, one commit as of 2026-07-06).
- **Branch name format**: Not established — suggest `feature/<description>` or `fix/<description>`.

### Commit Messages

- **Format**: Not established.
- **Existing examples**: `Initial commit from Create Next App` (sole commit).
- _Suggest adopting Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`._

### Pull Request Conventions

- **Template**: None.
- **Required checks**: None configured.
- **Remote**: No remote — local-only repo.

### Testing Conventions

- **Test file naming**: Not established — no tests exist.
- **Test naming**: Not established.
- **Coverage requirements**: None.

> _No testing infrastructure exists. If adding tests, suggest Vitest + React Testing Library for unit/integration, and Playwright for E2E._

### Documentation Conventions

- **Inline doc style**: JSDoc-style comments observed in `lib/toast.context.tsx` and `lib/use-toast.ts` (block comments with `@param`, `@returns`, `@example`).
- **Component props**: TypeScript interfaces serve as implicit documentation.
- **Architecture notes**: Narrative comments in component files (e.g., `DarkModeToggle.tsx` explains the CSS-trick approach).

### "Always Do" Rules

- Use `cn()` from `@/lib/utils` for any Tailwind class merging.
- Use `useToast()` or `useToastShorthand()` (from `@/lib/use-toast`) for any user-facing notifications.
- Add a unique `id` attribute to every interactive element (input, button, select trigger, etc.).
- Support dark mode via Tailwind `dark:` variant and `app/globals.css` CSS custom properties.
- Keep state in `TodoApp.tsx` (orchestrator) — do not scatter state across sibling components.

### "Never Do" Rules

- Never edit files inside `.next/` — they are generated and will be overwritten.
- Never edit `node_modules/` directly — use `npm install` / `npm uninstall`.
- Never introduce a backend, API route, or database without explicit instructions — this is a client-only app.
- Never hardcode colour hex/rgb values in component JSX — use Tailwind utility classes or CSS custom properties.
- Never add a theme management library (e.g., `next-themes`) — the dark-mode pattern is intentionally custom.
- Never use `alert()` or `console.log` as a substitute for user notifications — use the toast system.

---

_Last updated: 2026-07-06. Generated by context-cartographer._
