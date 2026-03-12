import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { ToastProvider } from '../components/ui'
import { saveTasks } from '../lib/storage'
import type { Task } from '../types/task'

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  const now = new Date().toISOString()
  return {
    title: 'Default task',
    description: '',
    status: 'Backlog',
    priority: 'Medium',
    assignee: 'Test User',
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

describe('Filtering behaviour', () => {
  beforeEach(() => {
    // Seed specific tasks so we have predictable state
    saveTasks([
      makeTask({ id: '1', title: 'Fix the login bug', status: 'In Progress', priority: 'High' }),
      makeTask({ id: '2', title: 'Write API docs', status: 'Backlog', priority: 'Medium' }),
      makeTask({ id: '3', title: 'Deploy to staging', status: 'Done', priority: 'Low' }),
    ])
  })

  it('filters tasks by text search across title', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Fix the login bug')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search tasks/i })
    await user.type(searchInput, 'api')

    await waitFor(() => {
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
      expect(screen.queryByText('Fix the login bug')).not.toBeInTheDocument()
      expect(screen.queryByText('Deploy to staging')).not.toBeInTheDocument()
    })
  })

  it('filters tasks by status using multi-select pills', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Fix the login bug')).toBeInTheDocument()
    })

    // Click "Done" status pill
    const donePill = screen.getByRole('button', { name: 'Done' })
    await user.click(donePill)

    await waitFor(() => {
      expect(screen.getByText('Deploy to staging')).toBeInTheDocument()
      expect(screen.queryByText('Fix the login bug')).not.toBeInTheDocument()
      expect(screen.queryByText('Write API docs')).not.toBeInTheDocument()
    })

    // Activate another status — "Backlog"
    const backlogPill = screen.getByRole('button', { name: 'Backlog' })
    await user.click(backlogPill)

    await waitFor(() => {
      expect(screen.getByText('Deploy to staging')).toBeInTheDocument()
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
      expect(screen.queryByText('Fix the login bug')).not.toBeInTheDocument()
    })
  })

  it('shows the result count when filters are active', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Fix the login bug')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search tasks/i })
    await user.type(searchInput, 'doc')

    await waitFor(() => {
      // The result count paragraph contains "Showing X of Y tasks"
      expect(screen.getByText(/showing/i)).toBeInTheDocument()
      // Only the matching task should be visible
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
      expect(screen.queryByText('Fix the login bug')).not.toBeInTheDocument()
    })
  })

  it('resets all filters when "Clear filters" is clicked', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Fix the login bug')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search tasks/i })
    await user.type(searchInput, 'something that matches nothing')

    await waitFor(() => {
      expect(screen.queryByText('Fix the login bug')).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /clear filters/i }))

    await waitFor(() => {
      expect(screen.getByText('Fix the login bug')).toBeInTheDocument()
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
      expect(screen.getByText('Deploy to staging')).toBeInTheDocument()
    })
  })

  it('changing task status via card dropdown moves it to the right column', async () => {
    const user = userEvent.setup()
    renderApp()

    await waitFor(() => {
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
    })

    // Find the status dropdown inside the specific task card
    const taskCard = screen.getByText('Write API docs').closest('[role="listitem"]') as HTMLElement
    const select = within(taskCard).getByRole('combobox')

    await user.selectOptions(select, 'In Progress')

    // Task should still be visible (no status filter active)
    await waitFor(() => {
      expect(screen.getByText('Write API docs')).toBeInTheDocument()
    })

    // Now filter to only "Backlog" — the task should disappear since it's now "In Progress"
    await user.click(screen.getByRole('button', { name: 'Backlog' }))

    await waitFor(() => {
      expect(screen.queryByText('Write API docs')).not.toBeInTheDocument()
    })
  })
})
