import type { Task } from '@/types/task'
import { generateId } from '@/lib/utils'

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

// Pre-populated tasks so the board isn't empty on first visit.
// Realistic enough to demonstrate all the UI states without being obviously fake.
export const SEED_TASKS: Task[] = [
  {
    id: generateId(),
    title: 'Set up CI pipeline',
    description:
      'Configure GitHub Actions with lint, type-check, test, and build steps. Deploy previews on PRs would be nice to have but not blocking.',
    status: 'Done',
    priority: 'High',
    assignee: 'Maya Chen',
    tags: ['devops', 'ci'],
    createdAt: daysAgo(14),
    updatedAt: daysAgo(7),
  },
  {
    id: generateId(),
    title: 'Design auth flow',
    description:
      'Figure out the login/logout UX. Going with email + magic link for now — avoids password complexity and we can add OAuth later.',
    status: 'In Progress',
    priority: 'High',
    assignee: 'Jordan Kim',
    tags: ['auth', 'design'],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(2),
  },
  {
    id: generateId(),
    title: 'Fix date formatting on Safari iOS',
    description:
      'Relative times show "Invalid date" for some users on Safari. Looks like a locale string parsing issue. Need to repro on an actual device.',
    status: 'In Progress',
    priority: 'Medium',
    assignee: 'Maya Chen',
    tags: ['bug', 'mobile'],
    createdAt: daysAgo(6),
    updatedAt: daysAgo(1),
  },
  {
    id: generateId(),
    title: 'Write OpenAPI docs for REST endpoints',
    description: 'Document all current endpoints. Start with auth and task routes, then the rest.',
    status: 'Backlog',
    priority: 'Medium',
    assignee: 'Sam Torres',
    tags: ['docs'],
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
  },
  {
    id: generateId(),
    title: 'Accessibility audit — main flows',
    description:
      'Run axe-core on the board and task form. Address anything A or AA. Keyboard nav and focus management are the main concerns.',
    status: 'Backlog',
    priority: 'Medium',
    assignee: 'Sam Torres',
    tags: ['a11y'],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: generateId(),
    title: 'Add dark mode support',
    description:
      'Use CSS custom properties to support prefers-color-scheme. The token structure should make this straightforward.',
    status: 'Backlog',
    priority: 'Low',
    assignee: 'Jordan Kim',
    tags: ['ui', 'theming'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
]
