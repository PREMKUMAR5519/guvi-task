import type { Task, StoredData, StoredDataV1, TaskV1 } from '@/types/task'

const STORAGE_KEY = 'twb_data'
const CURRENT_VERSION = 2

export type StorageResult =
  | { ok: true; data: Task[]; migrated: boolean }
  | { ok: false; error: string }

// Upgrades v1 tasks (no tags, no updatedAt) to the current shape.
// We derive updatedAt from createdAt since we don't have better info.
function migrateV1ToV2(v1: StoredDataV1): Task[] {
  return v1.tasks.map((t: TaskV1) => ({
    ...t,
    tags: [],
    updatedAt: t.createdAt,
  }))
}

export function loadTasks(): StorageResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ok: true, data: [], migrated: false }

    const parsed = JSON.parse(raw) as unknown

    if (typeof parsed !== 'object' || parsed === null) {
      return { ok: true, data: [], migrated: false }
    }

    // V1 detection: valid object but no schemaVersion field
    if (!('schemaVersion' in parsed)) {
      const migrated = migrateV1ToV2(parsed as StoredDataV1)
      saveTasks(migrated)
      return { ok: true, data: migrated, migrated: true }
    }

    const stored = parsed as StoredData
    if (stored.schemaVersion !== CURRENT_VERSION) {
      // Unknown future version — don't corrupt data, just start fresh
      return { ok: true, data: [], migrated: false }
    }

    return { ok: true, data: stored.tasks, migrated: false }
  } catch (err) {
    console.error('[storage] Failed to load tasks:', err)
    return { ok: false, error: 'Could not read saved data. Storage may be unavailable.' }
  }
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    const data: StoredData = { schemaVersion: 2, tasks }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (err) {
    console.error('[storage] Failed to save tasks:', err)
    return false
  }
}

// Used by tests and the migration demo to set up a v1 payload
export function writeV1Data(tasks: TaskV1[]): void {
  const v1: StoredDataV1 = { tasks }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(v1))
}
