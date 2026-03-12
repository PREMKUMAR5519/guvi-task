import { useState, useEffect, useCallback } from 'react'
import { loadTasks, saveTasks } from '@/lib/storage'
import type { Task } from '@/types/task'

interface UseTaskStorageReturn {
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  storageError: string | null
  migrated: boolean
  loaded: boolean
}

// Intentionally task-specific rather than a generic useLocalStorage<T> hook.
// The migration logic is tightly coupled to the Task type, so abstracting it
// further would just add indirection without real benefit here.
export function useTaskStorage(): UseTaskStorageReturn {
  const [tasks, setTasksState] = useState<Task[]>([])
  const [storageError, setStorageError] = useState<string | null>(null)
  const [migrated, setMigrated] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const result = loadTasks()
    if (result.ok) {
      setTasksState(result.data)
      setMigrated(result.migrated)
    } else {
      setStorageError(result.error)
    }
    setLoaded(true)
  }, [])

  const setTasks = useCallback((newTasks: Task[]) => {
    setTasksState(newTasks)
    const saved = saveTasks(newTasks)
    if (!saved) {
      setStorageError("Changes couldn't be saved — your browser storage may be full or unavailable.")
    }
  }, [])

  return { tasks, setTasks, storageError, migrated, loaded }
}
