# US-001 · Countdown Timer for To-Do Items

**Status**: Draft  
**Author**: Et Azad  
**Created**: 2026-07-07  
**Target Component(s)**: `TodoInput`, `TodoItem`, `TodoApp` (data model)

---

## User Story

> **As a** TaskFlow user,  
> **I want** to set a specific date **and time** deadline when creating or editing a to-do,  
> **So that** I can see a live countdown in the task list and have the task automatically closed when the deadline is reached.

---

## Background / Problem Statement

Currently, tasks accept a **date-only** due date (`YYYY-MM-DD`). This lacks time-level precision: two tasks both due "tomorrow" cannot be distinguished by urgency within the same day. Users also have no visual cue showing *how much time remains* before a deadline expires — they can only see a static label such as "Today" or "Tomorrow". Finally, there is no automated action when a deadline passes; overdue detection is purely visual.

This feature extends the deadline concept to **datetime** resolution, adds a **live countdown display** on each task card, and **automatically marks a task as completed** (closed) the moment the countdown hits zero — firing a **toast notification** to inform the user.

---

## Acceptance Criteria

| # | Criterion | Priority |
|---|---|---|
| AC-1 | The date picker in `TodoInput` is replaced/extended with a **datetime-local** input (`<input type="datetime-local">`) so users can pick both date and time in one control. | Must |
| AC-2 | The Edit Dialog in `TodoItem` likewise exposes a `datetime-local` input for the due date/time field. | Must |
| AC-3 | Each task card that has a deadline shows a **live countdown** in the meta row, ticking every second. | Must |
| AC-4 | Countdown format: **`Xd Xhr Xm Xs`** (days/hours/minutes/seconds), omitting leading zero units (e.g., `2h 5m 30s` when under a day). Sub-minute: `Xm Xs`. Sub-second not needed. | Must |
| AC-5 | When countdown reaches `0s`, the task is **automatically marked as completed** (same as clicking the checkbox). | Must |
| AC-6 | When auto-completion fires, a **toast notification** appears: e.g. *"⏰ Time's up! 'Buy groceries' has been marked as done."* | Must |
| AC-7 | Tasks **without** a deadline continue to work exactly as before — no regression. | Must |
| AC-8 | After a task is already **completed**, the countdown is **hidden** (replaced by the static due date label). | Must |
| AC-9 | Countdown is shown in **amber** when ≤ 1 hour remains, **red** when ≤ 10 minutes remain, **green** otherwise (active tasks only). | Should |
| AC-10 | Countdown state is purely client-side and survives page refresh — the timer re-derives the remaining time from the stored ISO datetime on mount. | Must |
| AC-11 | All new interactive elements (inputs, buttons) have unique `id` attributes consistent with existing conventions. | Must |
| AC-12 | The feature works correctly in both **light and dark** modes. | Must |

---

## Out of Scope

- Server-side or push notifications (no backend exists).
- Sound/audio alerts on expiry.
- Snooze / postpone on expiry.
- Sub-second display precision.
- Recurring tasks triggered by the countdown.

---

## Design Notes

### Data Model Change (`TodoApp.tsx`)

The `Todo` interface currently stores `dueDate: string | null` as a plain date string (`"YYYY-MM-DD"`).

**Proposed change**: keep the field name `dueDate` but store a **full ISO 8601 datetime string** (`"YYYY-MM-DDTHH:mm:ss"`) when a time is selected, and fall back to the existing date-only format when backwards-compat is needed.

```ts
// Before
dueDate: string | null;  // "2026-07-10"

// After — same field, richer value
dueDate: string | null;  // "2026-07-10T14:30:00" (ISO datetime) OR "2026-07-10" (legacy)
```

> [!IMPORTANT]
> Existing tasks stored in `localStorage` use date-only strings. The parsing logic must handle both formats gracefully so no user data is lost on upgrade.

### New Hook: `use-countdown.ts`

A dedicated `useCountdown(dueDate: string | null, onExpire: () => void)` hook should be extracted to `lib/use-countdown.ts`. This keeps `TodoItem` clean and makes the timer logic testable in isolation.

**Responsibilities**:
- Derive remaining seconds from `Date.now()` vs. the parsed due datetime.
- Tick every second via `setInterval` inside a `useEffect`.
- Call `onExpire()` exactly once when the remaining time hits zero.
- Clean up the interval on unmount.
- Return `{ days, hours, minutes, seconds, isExpired }`.

### Countdown Display Component

A small inline component `<CountdownBadge />` (or a helper function) in `TodoItem.tsx` renders the formatted countdown string with the correct colour class based on remaining time.

```
> 1 hr remaining   →  green   (e.g. "3d 2h 5m 6s")
≤ 1 hr remaining   →  amber   (e.g. "45m 12s")
≤ 10 min remaining →  red     (e.g. "8m 44s")
```

### Input Control

`<input type="datetime-local">` is a native HTML5 control — no extra dependency needed. It should:
- Replace the existing `type="date"` input in `TodoInput.tsx` and the Edit Dialog in `TodoItem.tsx`.
- Use `min` set to the current datetime string to prevent selecting past deadlines on creation.
- Store its value as a full ISO string (via `new Date(value).toISOString()`).

### Toast Message on Expiry

Use the existing `useToastShorthand().info(...)` or `.success(...)` pattern from `lib/use-toast.ts`. Do **not** use `sonner` directly (the project already uses a custom toast context for most places — check the current mixed usage of `sonner` vs custom toast and align to project preference).

> [!NOTE]
> `TodoInput.tsx` and `TodoItem.tsx` currently call `toast` from `sonner` directly. The team should decide whether to migrate these to the custom `useToastShorthand` hook or keep `sonner` for the countdown toast. Either way, the countdown expiry toast should be consistent with the majority pattern.

---

## Technical Checklist (Implementation Guidance)

Follow the **Adding a New Feature — Checklist** in `AGENTS.md`.

- [ ] **Data model** — update `Todo.dueDate` handling in `TodoApp.tsx` to parse ISO datetimes; keep backward-compat for legacy date-only strings.
- [ ] **`addTodo` / `editTodo`** — update function signatures to accept and pass through the full datetime string.
- [ ] **`lib/use-countdown.ts`** — create the countdown hook with `setInterval` + cleanup.
- [ ] **`TodoInput.tsx`** — swap `type="date"` → `type="datetime-local"`; update state and `onAdd` call.
- [ ] **`TodoItem.tsx`** — integrate `useCountdown`; render `<CountdownBadge>` in the meta row; wire `onExpire` → `onToggle`; update Edit Dialog to `datetime-local`.
- [ ] **`formatDueDate`** in `TodoItem.tsx` — extend to support ISO datetime strings (parse with `parseISO` from `date-fns`).
- [ ] **Toast on expiry** — fire exactly once per task expiry; guard against repeat firing if component re-renders.
- [ ] **`id` attributes** — add `id="todo-due-datetime"` (create) and `id="edit-due-datetime"` (edit dialog).
- [ ] **Dark mode** — use `dark:` Tailwind variants for countdown colour classes.
- [ ] **Lint** — `npm run lint` must pass.
- [ ] **Build** — `npm run build` must complete without TypeScript errors.

---

## Sample Tasks / Seed Data Update

The seed data in `TodoApp.tsx` uses `toISOString().split("T")[0]` to produce date-only strings. After this feature ships, seeds should be updated to use full datetime strings to demonstrate the countdown in a fresh install:

```ts
// Before
dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0]

// After
dueDate: new Date(Date.now() + 86400000).toISOString()
```

---

## UX Mockup (Text)

```
┌─────────────────────────────────────────────────────────────────┐
│  ☐  Review project proposal and provide feedback                │
│     [High] [Work] [📅 Tomorrow]  ⏱ 23h 14m 52s ← countdown    │
│                                              [✏️] [🗑️]          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  ☐  Submit expense report                                       │
│     [High] [Finance] [📅 Today]  ⏱ 8m 22s  ← red, urgent      │
│                                              [✏️] [🗑️]          │
└─────────────────────────────────────────────────────────────────┘

Toast on expiry:
┌─────────────────────────────────────────────────┐
│  ⏰  Time's up!                                  │
│     "Submit expense report" has been marked done │
└─────────────────────────────────────────────────┘
```

---

## Dependencies / Risk

| Item | Notes |
|---|---|
| `date-fns` | Already installed (`v4.4`). `parseISO`, `differenceInSeconds` will be used. |
| `localStorage` migration | Existing date-only strings must not break on first load after upgrade. |
| `setInterval` cleanup | Must clear on component unmount to avoid memory leaks. |
| Multiple expiry fires | Guard with a `ref` or `useEffect` dependency to ensure `onExpire` only fires once. |
| `sonner` vs custom toast | Resolve the mixed usage before or during this feature. |

---

## Definition of Done

- [ ] All Must-have acceptance criteria (AC-1 through AC-8, AC-10, AC-11, AC-12) are implemented and verified.
- [ ] Should-have criterion AC-9 (colour urgency levels) is implemented.
- [ ] No regressions on existing tasks without deadlines.
- [ ] `npm run lint` passes with no errors.
- [ ] `npm run build` completes with no TypeScript errors.
- [ ] Feature has been manually verified in both light and dark modes.
- [ ] AGENTS.md `Glossary` and `Repository Topology` sections updated to reflect any new files (`use-countdown.ts`).
