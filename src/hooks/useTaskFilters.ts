import { useState, useCallback, useEffect } from 'react'
import type { Task, Status, Priority } from '@/types/task'
import { PRIORITY_ORDER } from '@/lib/utils'

export type SortField = 'createdAt' | 'updatedAt' | 'priority'
export type SortDir = 'asc' | 'desc'

export interface FilterState {
  search: string
  statuses: Status[]
  priority: Priority | ''
  sortField: SortField
  sortDir: SortDir
}

const DEFAULTS: FilterState = {
  search: '',
  statuses: [],
  priority: '',
  sortField: 'updatedAt',
  sortDir: 'desc',
}

function readFromURL(): FilterState {
  const params = new URLSearchParams(window.location.search)
  return {
    search: params.get('search') ?? '',
    statuses: params.getAll('status') as Status[],
    priority: (params.get('priority') ?? '') as Priority | '',
    sortField: (params.get('sortField') ?? DEFAULTS.sortField) as SortField,
    sortDir: (params.get('sortDir') ?? DEFAULTS.sortDir) as SortDir,
  }
}

function writeToURL(state: FilterState): void {
  const params = new URLSearchParams()
  if (state.search) params.set('search', state.search)
  state.statuses.forEach(s => params.append('status', s))
  if (state.priority) params.set('priority', state.priority)
  if (state.sortField !== DEFAULTS.sortField) params.set('sortField', state.sortField)
  if (state.sortDir !== DEFAULTS.sortDir) params.set('sortDir', state.sortDir)

  const qs = params.toString()
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
}

export function useTaskFilters() {
  const [filters, setFilters] = useState<FilterState>(readFromURL)

  // Keep URL in sync whenever filters change
  useEffect(() => {
    writeToURL(filters)
  }, [filters])

  const setSearch = useCallback((search: string) => {
    setFilters(f => ({ ...f, search }))
  }, [])

  const toggleStatus = useCallback((status: Status) => {
    setFilters(f => {
      const active = f.statuses.includes(status)
      return {
        ...f,
        statuses: active
          ? f.statuses.filter(s => s !== status)
          : [...f.statuses, status],
      }
    })
  }, [])

  const setPriority = useCallback((priority: Priority | '') => {
    setFilters(f => ({ ...f, priority }))
  }, [])

  const setSort = useCallback((field: SortField) => {
    setFilters(f => ({
      ...f,
      sortField: field,
      // Same field clicked again → flip direction; new field → default desc
      sortDir: f.sortField === field && f.sortDir === 'desc' ? 'asc' : 'desc',
    }))
  }, [])

  const resetFilters = useCallback(() => setFilters(DEFAULTS), [])

  const hasActiveFilters =
    filters.search !== '' || filters.statuses.length > 0 || filters.priority !== ''

  function applyFilters(tasks: Task[]): Task[] {
    let result = [...tasks]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      )
    }

    if (filters.statuses.length > 0) {
      result = result.filter(t => filters.statuses.includes(t.status))
    }

    if (filters.priority) {
      result = result.filter(t => t.priority === filters.priority)
    }

    result.sort((a, b) => {
      let cmp = 0
      if (filters.sortField === 'priority') {
        cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      } else {
        cmp =
          new Date(a[filters.sortField]).getTime() -
          new Date(b[filters.sortField]).getTime()
      }
      return filters.sortDir === 'asc' ? cmp : -cmp
    })

    return result
  }

  return {
    filters,
    setSearch,
    toggleStatus,
    setPriority,
    setSort,
    resetFilters,
    hasActiveFilters,
    applyFilters,
  }
}
