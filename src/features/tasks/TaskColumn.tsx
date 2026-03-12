import { TaskCard } from './TaskCard'
import type { Task, Status } from '@/types/task'
import styles from './TaskColumn.module.scss'

interface Props {
  status: Status
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: Status) => void
  // Whether any filters are active — changes the empty state message
  filtersActive: boolean
}

const COLUMN_COLORS: Record<Status, string> = {
  Backlog: '#9e9b95',
  'In Progress': '#4a63e7',
  Done: '#287a55',
}

export function TaskColumn({
  status,
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  filtersActive,
}: Props) {
  const accentColor = COLUMN_COLORS[status]

  return (
    <section className={styles.column} aria-label={`${status} column`}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.dot} style={{ background: accentColor }} aria-hidden="true" />
          <h2 className={styles.statusName}>{status}</h2>
        </div>
        <span className={styles.count} aria-label={`${tasks.length} tasks`}>
          {tasks.length}
        </span>
      </div>

      <div className={styles.cards} role="list" aria-label={`${status} tasks`}>
        {tasks.length === 0 ? (
          <ColumnEmpty status={status} filtersActive={filtersActive} />
        ) : (
          tasks.map(task => (
            <div key={task.id} role="listitem">
              <TaskCard
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function ColumnEmpty({ status, filtersActive }: { status: Status; filtersActive: boolean }) {
  if (filtersActive) {
    return (
      <p className={styles.empty}>No {status.toLowerCase()} tasks match your filters.</p>
    )
  }

  const message: Record<Status, string> = {
    Backlog: 'Nothing queued up yet.',
    'In Progress': 'No tasks in flight.',
    Done: 'Nothing finished yet — get to it.',
  }

  return <p className={styles.empty}>{message[status]}</p>
}
