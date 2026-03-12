import { useMemo, useState } from 'react'
import { TaskColumn } from './TaskColumn'
import { TaskForm } from './TaskForm'
import { FilterBar } from './FilterBar'
import { Button } from '@/components/ui'
import { useTaskFilters } from '@/hooks/useTaskFilters'
import type { Task, TaskDraft, Status } from '@/types/task'
import { STATUSES } from '@/types/task'
import { generateId } from '@/lib/utils'
import styles from './TaskBoard.module.scss'

interface Props {
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
}

export function TaskBoard({ tasks, onTasksChange }: Props) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)

  const {
    filters,
    setSearch,
    toggleStatus,
    setPriority,
    setSort,
    resetFilters,
    hasActiveFilters,
    applyFilters,
  } = useTaskFilters()

  // Only recompute when tasks or filters change
  const filteredTasks = useMemo(() => applyFilters(tasks), [tasks, applyFilters])

  function openCreate() {
    setEditingTask(undefined)
    setFormOpen(true)
  }

  function openEdit(task: Task) {
    setEditingTask(task)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingTask(undefined)
  }

  function handleSave(draft: TaskDraft) {
    const now = new Date().toISOString()

    if (editingTask) {
      const updated: Task = { ...editingTask, ...draft, updatedAt: now }
      onTasksChange(tasks.map(t => (t.id === editingTask.id ? updated : t)))
    } else {
      const created: Task = { ...draft, id: generateId(), createdAt: now, updatedAt: now }
      onTasksChange([...tasks, created])
    }

    closeForm()
  }

  function handleDelete(id: string) {
    onTasksChange(tasks.filter(t => t.id !== id))
  }

  function handleStatusChange(id: string, status: Status) {
    const now = new Date().toISOString()
    onTasksChange(tasks.map(t => (t.id === id ? { ...t, status, updatedAt: now } : t)))
  }

  const tasksByStatus = useMemo(() => {
    const map: Record<Status, Task[]> = { Backlog: [], 'In Progress': [], Done: [] }
    for (const task of filteredTasks) {
      map[task.status].push(task)
    }
    return map
  }, [filteredTasks])

  return (
    <div className={styles.board}>
      <FilterBar
        filters={filters}
        onSearch={setSearch}
        onToggleStatus={toggleStatus}
        onSetPriority={setPriority}
        onSetSort={setSort}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
        totalVisible={filteredTasks.length}
        total={tasks.length}
      />

      <div className={styles.columns}>
        {STATUSES.map(status => (
          <TaskColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            onEdit={openEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            filtersActive={hasActiveFilters}
          />
        ))}
      </div>

      {tasks.length === 0 && !hasActiveFilters && (
        <div className={styles.emptyBoard}>
          <p className={styles.emptyText}>No tasks yet.</p>
          <Button onClick={openCreate} variant="primary">
            Add your first task
          </Button>
        </div>
      )}

      <button
        type="button"
        className={styles.fab}
        onClick={openCreate}
        aria-label="Create new task"
        title="New task"
      >
        +
      </button>

      <TaskForm
        open={formOpen}
        task={editingTask}
        onSave={handleSave}
        onClose={closeForm}
      />
    </div>
  )
}
