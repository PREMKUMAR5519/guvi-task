import React, { useState, useEffect } from 'react'
import { Modal, Button, TextInput, TextArea, Select } from '@/components/ui'
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges'
import type { Task, TaskDraft, Priority, Status } from '@/types/task'
import { PRIORITIES, STATUSES } from '@/types/task'
import styles from './TaskForm.module.scss'

interface Props {
  open: boolean
  task?: Task // undefined = creating new
  onSave: (draft: TaskDraft) => void
  onClose: () => void
}

interface FormValues {
  title: string
  description: string
  status: Status
  priority: Priority
  assignee: string
  tagsRaw: string // comma-separated input → split to string[] on save
}

interface FormErrors {
  title?: string
  assignee?: string
}

function initialValues(task?: Task): FormValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'Backlog',
    priority: task?.priority ?? 'Medium',
    assignee: task?.assignee ?? '',
    tagsRaw: task?.tags.join(', ') ?? '',
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.title.trim()) {
    errors.title = 'Title is required.'
  } else if (values.title.trim().length < 3) {
    errors.title = 'Title should be at least 3 characters.'
  }
  if (!values.assignee.trim()) {
    errors.assignee = 'Assignee is required.'
  }
  return errors
}

function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map(t => t.trim().toLowerCase())
    .filter(Boolean)
}

const STATUS_OPTIONS = STATUSES.map(s => ({ value: s, label: s }))
const PRIORITY_OPTIONS = PRIORITIES.map(p => ({ value: p, label: p }))

const ASSIGNEE_SUGGESTIONS = ['Maya Chen', 'Jordan Kim', 'Sam Torres', 'Alex Rivera']

export function TaskForm({ open, task, onSave, onClose }: Props) {
  const isEditing = !!task
  const [values, setValues] = useState<FormValues>(initialValues(task))
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const original = JSON.stringify(initialValues(task))
  const isDirty = JSON.stringify(values) !== original
  const { confirmDiscard } = useUnsavedChanges(isDirty && open)

  // Reset form when task prop changes (opening a different task for edit)
  useEffect(() => {
    setValues(initialValues(task))
    setErrors({})
    setSubmitted(false)
  }, [task, open])

  // Re-validate on change after first submission attempt
  useEffect(() => {
    if (submitted) setErrors(validate(values))
  }, [values, submitted])

  const set = (field: keyof FormValues) => (value: string) => {
    setValues(prev => ({ ...prev, [field]: value }))
  }

  const handleClose = () => {
    if (confirmDiscard()) onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(values)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    onSave({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      assignee: values.assignee.trim(),
      tags: parseTags(values.tagsRaw),
    })
  }

  const footer = (
    <>
      <Button variant="secondary" onClick={handleClose} type="button">
        Cancel
      </Button>
      <Button variant="primary" type="submit" form="task-form">
        {isEditing ? 'Save changes' : 'Create task'}
      </Button>
    </>
  )

  return (
    <Modal
      open={open}
      title={isEditing ? 'Edit task' : 'New task'}
      onClose={handleClose}
      footer={footer}
      size="md"
    >
      <form id="task-form" onSubmit={handleSubmit} noValidate>
        <div className={styles.fields}>
          <TextInput
            label="Title"
            value={values.title}
            onChange={e => set('title')(e.target.value)}
            error={errors.title}
            placeholder="What needs to happen?"
            required
            autoFocus={!isEditing}
          />

          <TextArea
            label="Description"
            value={values.description}
            onChange={e => set('description')(e.target.value)}
            placeholder="Any context, links, or acceptance criteria…"
            rows={3}
          />

          <div className={styles.row}>
            <Select
              label="Status"
              options={STATUS_OPTIONS}
              value={values.status}
              onChange={e => set('status')(e.target.value)}
            />
            <Select
              label="Priority"
              options={PRIORITY_OPTIONS}
              value={values.priority}
              onChange={e => set('priority')(e.target.value)}
            />
          </div>

          <div className={styles.assigneeField}>
            <TextInput
              label="Assignee"
              value={values.assignee}
              onChange={e => set('assignee')(e.target.value)}
              error={errors.assignee}
              placeholder="Who's on this?"
              list="assignee-suggestions"
              required
            />
            <datalist id="assignee-suggestions">
              {ASSIGNEE_SUGGESTIONS.map(name => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          <TextInput
            label="Tags"
            value={values.tagsRaw}
            onChange={e => set('tagsRaw')(e.target.value)}
            placeholder="bug, frontend, urgent (comma-separated)"
            hint="Separate multiple tags with commas"
          />
        </div>
      </form>
    </Modal>
  )
}
