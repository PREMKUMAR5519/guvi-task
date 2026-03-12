# Team Workflow Board

A mini task management board — think a slimmed-down Jira/Trello — with a small reusable component library built alongside it.

---

## Getting started

```bash
npm install
npm run dev
```

Tests:
```bash
npm test          # run once
npm run test:watch # watch mode
```

Build:
```bash
npm run build
npm run preview
```

Requires Node 18+.

---

## What it does

- **Board view** — three columns (Backlog, In Progress, Done), each showing task cards. Status changes via a dropdown on each card.
- **Create / edit tasks** — modal form with client-side validation and dirty-state detection. Warns before closing if you have unsaved changes.
- **Filtering & sorting** — search by title/description, filter by status (multi-select) and priority, sort by updated date / created date / priority. All filter state syncs to the URL query string so it survives refresh and can be shared.
- **Persistence** — tasks saved to `localStorage`. Includes a schema version and a v1→v2 migration (adds `tags` and `updatedAt`). A toast appears once if migration ran.
- **Component library** — Button, TextInput, TextArea, Select, Badge, Card, Modal, Toast — all in `src/components/ui/`, styled with SCSS Modules and shared design tokens.

---

## Architecture overview

```
src/
  types/          Domain types (Task, Status, Priority, storage shapes)
  lib/            Pure utilities: storage read/write/migration, cx(), relativeTime()
  hooks/          useTaskStorage, useTaskFilters, useUnsavedChanges
  components/ui/  Reusable design system components
  features/tasks/ Board, column, card, form, filter bar — task-specific UI
  styles/         _variables.scss (injected globally), global.scss
  test/           Vitest + RTL tests
```

Task state lives in `App.tsx` via `useState` and flows down as props. No external state library — the data flow is simple enough that Zustand would just add indirection.

Filters live in `useTaskFilters`, which reads from and writes to `URLSearchParams` on every change. The hook uses `history.replaceState` directly, so there's no React Router dependency.

The design system tokens are in `_variables.scss` and injected into every SCSS module via Vite's `additionalData` preprocessor option, so components don't need to import them individually.

---

## Key decisions and trade-offs

**Status change via dropdown, not drag-and-drop**
DnD is doable but fiddly to get right with keyboard accessibility. For a time-boxed assignment, the dropdown is more reliable, more accessible, and easier to test. It's noted as a known limitation.

**No React Router**
The app is a single page with no routes. Using `window.history.replaceState` + `URLSearchParams` directly keeps the dependency list short and the code straightforward.

**Schema versioning in localStorage**
The stored object has a top-level `schemaVersion: 2`. Absence of this field means v1. The migration adds `tags: []` and derives `updatedAt` from `createdAt`. This is intentionally simple — a real app would have a more robust migration chain.

**Seed data on first visit**
When localStorage is empty, the app loads a set of pre-made tasks so the board isn't a blank slate. If you want a clean state for testing, open DevTools → Application → Storage → Clear localStorage.

**`memo` on TaskCard**
The card list re-renders on every task update. `React.memo` means cards that didn't change skip the render. This matters most when the list is long — measured and added, not applied everywhere speculatively.

**SCSS Modules over Tailwind**
The component library has its own design language (tokens, shadows, motion), which is easier to express in SCSS than in utility classes. Tailwind would also be reasonable.

---

## Known limitations

- No drag-and-drop between columns (status dropdown instead)
- No real multi-user support — everything is local
- `localStorage` limit is ~5MB; no warnings if you approach it
- Migration demo requires manually planting v1 data (see `writeV1Data` in `src/lib/storage.ts`)
- No optimistic updates on save failures — the error toast is the only feedback

---

## AI usage disclosure

GitHub Copilot was used during development for:

- Boilerplate completions on the form validation logic (accepted after review, minor renames)
- Initial scaffold of the SCSS token file (adjusted variable naming convention, added priority colors)
- The `FOCUSABLE_SELECTORS` string in Modal.tsx (standard pattern, kept as-is)

All component structure, architectural decisions, hook design, filter/sort logic, migration strategy, and test cases were written manually. The seed data copy was written by hand.
