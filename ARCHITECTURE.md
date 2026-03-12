# Architecture notes

## Component hierarchy

```
App
├── (ToastProvider — wraps in main.tsx)
├── AppHeader
└── TaskBoard
    ├── FilterBar
    │   ├── search input
    │   ├── status pills (multi-select)
    │   ├── priority select
    │   └── sort toggle buttons
    ├── TaskColumn × 3 (Backlog | In Progress | Done)
    │   └── TaskCard × n
    │       ├── Badge (priority)
    │       ├── Badge × n (tags)
    │       ├── status select (inline)
    │       └── edit / delete buttons
    └── TaskForm (rendered in Modal)
        ├── TextInput (title, assignee, tags)
        ├── TextArea (description)
        └── Select × 2 (status, priority)

Design system (src/components/ui/)
  Button  TextInput  TextArea  Select  Badge  Card  Modal  ToastProvider
```

---

## Storage versioning and migration

Tasks are stored under the key `twb_data` in `localStorage`. The wrapper object has a `schemaVersion` field:

```json
{
  "schemaVersion": 2,
  "tasks": [ ... ]
}
```

**V1 shape** (the "old" format, for demo purposes):
```json
{
  "tasks": [
    { "id": "...", "title": "...", "status": "Backlog", "priority": "High",
      "assignee": "...", "description": "...", "createdAt": "..." }
  ]
}
```
Notice: no `schemaVersion` key, no `tags`, no `updatedAt`.

**Detection logic** in `loadTasks()` (`src/lib/storage.ts`):
1. Parse the raw JSON.
2. If the parsed object has no `schemaVersion` property → treat as V1.
3. Run `migrateV1ToV2`: add `tags: []`, set `updatedAt = createdAt` for each task.
4. Write migrated data back to storage (now as V2).
5. Return `{ migrated: true }` so the caller can show a toast.

If `schemaVersion` exists but isn't `2` (e.g. a future version read by an older client), the app falls back to an empty task list to avoid corrupting data.

To test the migration manually:
```ts
import { writeV1Data } from './src/lib/storage'
writeV1Data([{ id: '1', title: 'Old task', status: 'Backlog', priority: 'Medium',
               assignee: 'Me', description: '', createdAt: new Date().toISOString() }])
// Then reload the page
```

---

## Refactor done during the assignment

**Original:** `FilterBar` was receiving the raw `tasks` array and doing the filtering/sorting internally, then emitting the result upward via a callback. This caused the filter logic to be duplicated: once inside `FilterBar` for display purposes and again in `TaskBoard` for the column grouping.

**After:** Extracted `useTaskFilters` as a standalone hook that owns the filter state and provides an `applyFilters(tasks)` function. `TaskBoard` calls `applyFilters` to get the filtered list, then groups it by status. `FilterBar` only receives filter state and setters — it has no knowledge of the task list at all.

This made `FilterBar` a pure controlled component (easier to test) and gave `TaskBoard` a single source of truth for what's visible.

---

## Performance issue identified and improved

**Issue:** Every time any task changed (status update, edit, delete), the entire `tasks` array was passed down through `TaskBoard` → `TaskColumn` → `TaskCard`. Since `TaskCard` is rendered inside a `.map()`, all cards re-rendered on every change — even cards for tasks that hadn't changed.

**Fix:** Wrapped `TaskCard` in `React.memo`. Now a card only re-renders when its specific `task` prop (or its callbacks) changes. The callbacks (`onEdit`, `onDelete`, `onStatusChange`) are defined in `TaskBoard` without `useCallback` — they close over `tasks` via `onTasksChange`, which means they get a new reference on each render. This is an acceptable trade-off: the board-level re-render is infrequent enough that the overhead of stable callbacks isn't worth the complexity. If the list grew beyond ~100 tasks, revisiting this with `useCallback` would be worthwhile.

The `applyFilters` result is also wrapped in `useMemo` in `TaskBoard`, which avoids re-sorting/filtering the list on every render when only unrelated state changes.
