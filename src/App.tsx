import { useEffect, useCallback } from 'react'
import { TaskBoard } from './features/tasks/TaskBoard'
import { useTaskStorage } from './hooks/useTaskStorage'
import { useToast } from './components/ui'
import { SEED_TASKS } from './features/tasks/seedData'
import type { Task } from './types/task'
import styles from './App.module.scss'

export function App() {
  const { tasks, setTasks, storageError, migrated, loaded } = useTaskStorage()
  const { addToast } = useToast()

  // Seed on first visit — only runs when storage comes back empty
  useEffect(() => {
    if (loaded && tasks.length === 0 && !storageError) {
      setTasks(SEED_TASKS)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded])

  useEffect(() => {
    if (migrated) {
      addToast('Your saved tasks were updated to the latest format.', 'info')
    }
  }, [migrated, addToast])

  useEffect(() => {
    if (storageError) {
      addToast(storageError, 'error')
    }
  }, [storageError, addToast])

  const handleTasksChange = useCallback(
    (updated: Task[]) => {
      setTasks(updated)
    },
    [setTasks],
  )

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">◈</span>
            <h1 className={styles.appName}>Workflow</h1>
          </div>
          <p className={styles.tagline}>
            {tasks.length} task{tasks.length !== 1 ? 's' : ''}
          </p>
        </div>
      </header>

      <main className={styles.main}>
        {!loaded ? (
          <div className={styles.loading} aria-label="Loading tasks">
            <span className={styles.loadingDot} />
            <span className={styles.loadingDot} />
            <span className={styles.loadingDot} />
          </div>
        ) : (
          <TaskBoard tasks={tasks} onTasksChange={handleTasksChange} />
        )}
      </main>
    </div>
  )
}
