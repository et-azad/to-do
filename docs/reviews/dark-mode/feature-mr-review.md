# Feature MR Review — Dark Mode Toggle

### MR Quality Score: 78%

> Start at 100%. Deduct ~15-20% per Critical, ~5-10% per Warning, ~1-2% per Suggestion.
> 90-100 Excellent | 70-89 Good | 50-69 Needs Work | <50 Major Issues

| Deduction | Reason |
|---|---|
| -15% | Critical — ESLint error: `setState` called synchronously inside `useEffect` |
| -5%  | Warning — Active filter tab has insufficient dark-mode contrast (`dark:bg-card`) |
| -1%  | Suggestion — `"theme"` localStorage key is a duplicated string literal |
| -1%  | Suggestion — `useState` missing explicit TypeScript generic |

---

### Summary

The feature adds system-aware dark mode to the TaskFlow app via a floating toggle button (bottom-right). The overall architecture is solid: the inline `<head>` script eliminates flash-of-wrong-theme (FOUC), `suppressHydrationWarning` is correctly applied, and the CSS variable token system is comprehensive. All hardcoded Tailwind colour classes across stats, filters, input, and item components have been updated with appropriate `dark:` variants. However, the `DarkModeToggle` component introduces a **lint-breaking ESLint error** (`react-hooks/set-state-in-effect`) by calling `setState` synchronously inside a `useEffect`. This also causes a brief layout shift and unnecessary re-renders — a pattern the Next.js guide (referenced in `AGENTS.md`) explicitly flags as inferior to the lazy `useState` initialiser. Additionally, the active filter tab's selected state has an almost-invisible contrast difference in dark mode.

### Verdict: CHANGES REQUESTED

---

### Acceptance Criteria Validation

No formal ticket ACs were provided, so these are inferred from the feature request: "add dark mode with a floating toggle button at the bottom right corner."

| AC | Description | Status | Evidence |
|----|-------------|--------|----------|
| AC1 | Dark mode colour scheme applied to the entire page | PASS | `globals.css` `.dark { }` block; `dark:` variants on all components |
| AC2 | Floating toggle button in bottom-right corner | PASS | `DarkModeToggle.tsx:L37` — `fixed bottom-6 right-6` |
| AC3 | Button toggles between light and dark mode | PASS | `DarkModeToggle.tsx:L20-L28` |
| AC4 | Preference persisted across page reloads | PASS | `localStorage.setItem("theme", ...)` in toggle + inline script reads it back |
| AC5 | No flash of wrong theme on page load | PASS | `layout.tsx:L38-L42` — inline `<head>` script runs before first paint |
| AC6 | System preference respected (initial load) | PASS | `layout.tsx:L40` — `window.matchMedia("(prefers-color-scheme:dark)")` fallback |

**Coverage: 6/6 ACs satisfied** — feature is functionally complete.

---

### Scope Compliance

| Scope Item | Status | Notes |
|------------|--------|-------|
| Dark colour palette | ✅ | Full token set in `.dark {}` |
| Toggle button (floating, bottom-right) | ✅ | |
| All existing components updated | ✅ | Stats, Filters, Input, Item all patched |
| Custom CSS utilities updated | ✅ | `gradient-bg`, `card-glass`, `priority-*` |
| No unrelated changes | ✅ | All changed lines are theme-related |

---

### Findings

---

#### Critical

- [ ] **`setState` called synchronously inside `useEffect` — ESLint error blocking CI** — `components/todo/DarkModeToggle.tsx:L11-L14`

  The linter (`react-hooks/set-state-in-effect`) reports a hard **error** (not a warning) for this pattern:

  ```
  error  Calling setState synchronously within an effect can trigger cascading renders
  ```

  ```tsx
  // ❌ Current — fails eslint, causes layout shift, adds two extra re-renders
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  if (!mounted) return null;
  ```

  The `AGENTS.md` mandates reading the Next.js guides before coding. The guide at
  `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`
  explicitly states:

  > *"Deferring to `useEffect` avoids the error but introduces a **visible flash**."*

  And recommends the **lazy `useState` initialiser** instead, which reads from the DOM
  (the inline script has already set the `.dark` class before React hydrates, so they
  always agree — no hydration mismatch, no flash, no extra renders):

  ```tsx
  // ✅ Fix — no lint error, no layout shift, no extra re-renders
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });
  // ↑ No mounted guard needed; remove the if (!mounted) return null entirely
  ```

  Fixing this also eliminates the `mounted` state, the `if (!mounted) return null`
  guard, and the brief period where the button is invisible after page load.

---

#### Warnings

- [ ] **Active filter tab is nearly invisible in dark mode** — `components/todo/TodoFilters.tsx:L80`

  In light mode the selected tab pops clearly: `bg-white` against a `bg-muted/60` pill — a
  large lightness gap. In dark mode `dark:bg-card` (`oklch(0.18 0.03 270)`) is placed
  inside a `bg-muted/60` container where the effective blended lightness (muted = `0.22`
  at 60% opacity over the dark card-glass background ≈ `0.13`) resolves to roughly
  `0.184` — almost identical to the card value of `0.18`. The active tab is barely
  distinguishable from the pill background.

  ```tsx
  // ❌ Current — active tab nearly same lightness as its container in dark mode
  filter === value
    ? "bg-white dark:bg-card text-primary shadow-sm shadow-primary/10"
    : "text-muted-foreground hover:text-foreground"
  ```

  ```tsx
  // ✅ Fix — use accent (oklch(0.28) in dark) which sits clearly above muted/60
  filter === value
    ? "bg-white dark:bg-accent text-primary shadow-sm shadow-primary/10"
    : "text-muted-foreground hover:text-foreground"
  ```

  `--accent` in dark mode is `oklch(0.28 0.08 270)` — visibly lighter than the
  muted/60 container blend, restoring the same "raised tab" hierarchy as light mode.

---

#### Suggestions

- [ ] **`"theme"` key is a duplicated string literal — extract as a constant** — `components/todo/DarkModeToggle.tsx:L19,L22`

  The string `"theme"` appears twice in `toggle()` and a third time in the inline
  script in `layout.tsx`. If the key name ever changes, it must be hunted down in
  three separate places.

  ```tsx
  // ❌ Current
  localStorage.setItem("theme", "dark");   // L19
  localStorage.setItem("theme", "light");  // L22
  ```

  ```tsx
  // ✅ Fix — declare once and reuse
  const STORAGE_KEY = "theme";
  // ...
  localStorage.setItem(STORAGE_KEY, "dark");
  localStorage.setItem(STORAGE_KEY, "light");
  ```

  The inline script in `layout.tsx` cannot import the constant (it's a serialised
  string), but a JSDoc comment on `STORAGE_KEY` noting `// keep in sync with
  layout.tsx inline script` is sufficient to keep them aligned.

- [ ] **`useState` missing explicit TypeScript generic** — `components/todo/DarkModeToggle.tsx:L6`

  Every other `useState` in the codebase uses an explicit type parameter
  (`useState<boolean>`, `useState<Priority>`, `useState<FilterType>`, etc.).

  ```tsx
  // ❌ Current — TypeScript infers correctly but inconsistent with codebase style
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ✅ Fix
  const [dark, setDark] = useState<boolean>(false);
  ```

  (Moot once the lazy-initialiser fix from the Critical is applied — the `mounted`
  state disappears entirely, and the lazy initialiser return type is inferred as
  `boolean` from the condition.)

---

#### Positive Observations

- **Correct FOUC strategy** — the `<head>` inline script is the right tool here.
  It runs synchronously during HTML parsing, before any paint, which is what the
  Next.js guide recommends. The `try/catch` correctly handles environments where
  `localStorage` is blocked (private browsing, strict CSPs).
- **`suppressHydrationWarning` placement is correct** — applied to both `<html>`
  (suppresses the class attribute mismatch caused by the inline script) and the
  `<script>` element (suppresses React's script-tag-in-component warning during hydration).
- **System preference fallback** — automatically honouring `prefers-color-scheme: dark`
  when no explicit preference is stored is excellent UX that was not even in the original
  request.
- **Comprehensive CSS token coverage** — all 30+ semantic design tokens have dark
  values, including the sidebar and chart tokens, using consistent `oklch` colour space.
- **Dark priority badge colours use opacity-tinted darks** (e.g. `dark:bg-red-900/40`)
  rather than solid saturated backgrounds — well-judged, avoids garish colours on dark
  surfaces.
- **Custom CSS utility dark overrides are correctly scoped** — `.dark .gradient-bg`,
  `.dark .card-glass`, and `.dark .priority-*` correctly use the descendant-selector
  pattern (matching how `@custom-variant dark (&:is(.dark *))` works for Tailwind
  utilities).
- **`active:scale-95` + `hover:scale-110`** on the toggle button gives satisfying tactile
  feedback without any JavaScript.

---

### Backward Compatibility Assessment

No API or data-contract changes. The only persisted state is a new `"theme"` key in
`localStorage` — additive, doesn't affect any existing key. Existing users who have
never toggled will correctly fall back to system preference. No breaking changes.

---

### Impact Analysis

| File | Risk | Notes |
|------|------|-------|
| `app/layout.tsx` | Low | `suppressHydrationWarning` + inline script are scoped to `<html>`; no effect on children |
| `app/globals.css` | Low | `.dark { }` only activates when `.dark` class is present; existing light styles unchanged |
| `components/todo/DarkModeToggle.tsx` | Low | New leaf component; isolated |
| `components/todo/Todo*.tsx` | Low | Only added `dark:` class strings; light-mode rendering is unchanged |

---

### Additional Observations *(pre-existing — not introduced by this MR)*

- `components/todo/TodoFilters.tsx:L5` — `Badge` is imported but never used (pre-existing lint warning).
- `components/todo/TodoInput.tsx:L6,L15` — `Badge` and `Todo` are imported but never used (pre-existing lint warnings).
- `components/todo/TodoItem.tsx:L5` — `Badge` is imported but never used (pre-existing lint warning).
- The project has no test runner configured (`package.json` has no `test` script, no jest/vitest dependency). Dark mode state logic (toggle, persistence, system preference) would benefit from unit tests once a test framework is added.

---

### Flow Diagram

```mermaid
sequenceDiagram
    participant Browser
    participant InlineScript as Inline Script (head)
    participant React
    participant DarkModeToggle
    participant DOM as document.documentElement
    participant LS as localStorage

    Browser->>InlineScript: Parse HTML (before paint)
    InlineScript->>LS: getItem("theme")
    alt saved "dark" OR (no pref AND system prefers dark)
        InlineScript->>DOM: classList.add("dark")
    end
    Browser->>React: Hydrate
    React->>DarkModeToggle: Initialize (lazy useState)
    DarkModeToggle->>DOM: classList.contains("dark") → initial state
    Note over DarkModeToggle: State matches DOM — no mismatch, no flash ✓

    Browser->>DarkModeToggle: User clicks toggle
    DarkModeToggle->>DOM: classList.add/remove("dark")
    DarkModeToggle->>LS: setItem("theme", "dark"|"light")
    DarkModeToggle->>DarkModeToggle: setDark(next) → re-render icon
```

---

### Checklist Coverage

| Section | Status | Notes |
|---|---|---|
| Acceptance Criteria | ✅ | 6/6 ACs satisfied |
| Scope | ✅ | No scope creep, no missing items |
| Code Quality | ⚠️ | ESLint error in DarkModeToggle; duplicated string literal |
| Noise Changes | ✅ | All changes are theme-related |
| API & Compatibility | ✅ | Additive localStorage key only |
| DI & Architecture | ✅ | New component follows existing patterns |
| Static Analysis | ❌ | 1 ESLint **error** (`react-hooks/set-state-in-effect`) — blocks CI |
| Security | ✅ | `dangerouslySetInnerHTML` content is a static string; no user input |
| Frontend | ⚠️ | Active filter tab contrast issue in dark mode |
| Tests | N/A | No test infrastructure exists project-wide (pre-existing gap) |
| DB & Migrations | N/A | No DB changes |
| Performance | ✅ | Lazy initialiser fix will remove two extra renders per page load |
| Observability | N/A | |
| Impact Analysis | ✅ | Isolated; backward compatible |
