import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { ToastProvider } from '../components/ui'
import { saveTasks } from '../lib/storage'
import type { Task } from '../types/task'

function stubTask(overrides: Partial<Task> & { id: string }): Task {
  const now = new Date().toISOString()
  return {
    title: 'Stub',
    description: '',
    status: 'Backlog',
    priority: 'Medium',
    assignee: 'Stub User',
    tags: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function renderApp() {
  return render(
    <ToastProvider>
      <App />
    </ToastProvider>,
  )
}

describe('Task creation workflow', () => {
  it('creates a task and shows it on the board', async () => {
    const user = userEvent.setup()
    renderApp()

    // Wait for the board to load (seed data or empty state)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create new task/i })).toBeInTheDocument()
    })

    // Open the create form via FAB
    await user.click(screen.getByRole('button', { name: /create new task/i }))

    // Dialog should be open
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /new task/i })).toBeInTheDocument()

    // Fill in the form
    await user.type(screen.getByLabelText(/title/i), 'Write release notes')
    await user.type(screen.getByLabelText(/assignee/i), 'Maya Chen')
    await user.type(screen.getByLabelText(/description/i), 'Cover all breaking changes.')

    // Submit
    await user.click(screen.getByRole('button', { name: /create task/i }))

    // Dialog should close
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    // New task card should appear on the board
    expect(screen.getByText('Write release notes')).toBeInTheDocument()
  })

  it('shows validation errors when required fields are empty', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create new task/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /create new task/i }))
    await user.click(screen.getByRole('button', { name: /create task/i }))

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument()
      expect(screen.getByText(/assignee is required/i)).toBeInTheDocument()
    })

    // Dialog stays open
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('updates task count in the header after creating a task', async () => {
    const user = userEvent.setup()

    // Pre-populate so the seeding logic doesn't fire (it only seeds when storage is empty)
    saveTasks([stubTask({ id: 'pre-existing', title: 'Pre-existing task' })])

    renderApp()

    await waitFor(() => {
      expect(screen.getByText('1 task')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /create new task/i }))
    await user.type(screen.getByLabelText(/title/i), 'Check error logs')
    await user.type(screen.getByLabelText(/assignee/i), 'Sam Torres')
    await user.click(screen.getByRole('button', { name: /create task/i }))

    await waitFor(() => {
      expect(screen.getByText('2 tasks')).toBeInTheDocument()
    })
  })
})

describe('Task deletion', () => {
  it('removes the task from the board after confirming deletion', async () => {
    const user = userEvent.setup()
    // Pre-confirm the browser dialog
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderApp()

    // Create a task first
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create new task/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /create new task/i }))
    await user.type(screen.getByLabelText(/title/i), 'Task to delete')
    await user.type(screen.getByLabelText(/assignee/i), 'Jordan Kim')
    await user.click(screen.getByRole('button', { name: /create task/i }))

    await waitFor(() => {
      expect(screen.getByText('Task to delete')).toBeInTheDocument()
    })

    // Click delete
    await user.click(screen.getByRole('button', { name: /delete "task to delete"/i }))

    await waitFor(() => {
      expect(screen.queryByText('Task to delete')).not.toBeInTheDocument()
    })

    vi.restoreAllMocks()
  })
})
