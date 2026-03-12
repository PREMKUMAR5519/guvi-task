export type Status = 'Backlog' | 'In Progress' | 'Done'
export type Priority = 'Low' | 'Medium' | 'High'

export interface Task {
  id: string
  title: string
  description: string
  status: Status
  priority: Priority
  assignee: string
  tags: string[]
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}

// What the form submits — system fields are added by the caller
export type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>

export const STATUSES: Status[] = ['Backlog', 'In Progress', 'Done']
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High']

// ---- Storage shapes --------------------------------------------------------

export interface StoredData {
  schemaVersion: 2
  tasks: Task[]
}

// The old schema before we added tags and updatedAt (for migration demo)
export interface TaskV1 {
  id: string
  title: string
  description: string
  status: Status
  priority: Priority
  assignee: string
  createdAt: string
}

export interface StoredDataV1 {
  tasks: TaskV1[]
  // intentionally no schemaVersion — that's how we detect it
}
