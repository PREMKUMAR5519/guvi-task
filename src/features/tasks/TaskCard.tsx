import React, { memo } from 'react'
import { Badge, Card } from '@/components/ui'
import { relativeTime, initials, cx } from '@/lib/utils'
import type { Task, Status, Priority } from '@/types/task'
import { STATUSES } from '@/types/task'
import styles from './TaskCard.module.scss'

interface Props {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: Status) => void
}

function priorityVariant(p: Priority): 'priority-high' | 'priority-medium' | 'priority-low' {
  if (p === 'High') return 'priority-high'
  if (p === 'Medium') return 'priority-medium'
  return 'priority-low'
}

export const TaskCard = memo(function TaskCard({ task, onEdit, onDelete, onStatusChange }: Props) {
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(task.id, e.target.value as Status)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm(`Delete "${task.title}"?`)) {
      onDelete(task.id)
    }
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit(task)
  }

  return (
    <Card className={styles.card} padding="sm">
      <div className={styles.top}>
        <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={handleEdit}
            aria-label={`Edit "${task.title}"`}
          >
            Edit
          </button>
          <button
            type="button"
            className={cx(styles.actionBtn, styles.deleteBtn)}
            onClick={handleDelete}
            aria-label={`Delete "${task.title}"`}
          >
            Delete
          </button>
        </div>
      </div>

      <h3 className={styles.title}>{task.title}</h3>

      {task.tags.length > 0 && (
        <div className={styles.tags}>
          {task.tags.map(tag => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className={styles.meta}>
        <div className={styles.assignee} title={task.assignee}>
          <span className={styles.avatar} aria-hidden="true">
            {initials(task.assignee)}
          </span>
          <span className={styles.assigneeName}>{task.assignee}</span>
        </div>
        <time
          dateTime={task.updatedAt}
          className={styles.time}
          title={new Date(task.updatedAt).toLocaleString()}
        >
          {relativeTime(task.updatedAt)}
        </time>
      </div>

      <div className={styles.statusRow}>
        <label htmlFor={`status-${task.id}`} className={styles.statusLabel}>
          Status
        </label>
        <select
          id={`status-${task.id}`}
          value={task.status}
          onChange={handleStatusChange}
          className={styles.statusSelect}
        >
          {STATUSES.map(s => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </Card>
  )
})
