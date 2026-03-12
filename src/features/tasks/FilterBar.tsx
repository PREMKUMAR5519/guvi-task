import { Button, Badge } from '@/components/ui'
import type { FilterState, SortField } from '@/hooks/useTaskFilters'
import type { Status, Priority } from '@/types/task'
import { STATUSES, PRIORITIES } from '@/types/task'
import styles from './FilterBar.module.scss'

interface Props {
  filters: FilterState
  onSearch: (q: string) => void
  onToggleStatus: (s: Status) => void
  onSetPriority: (p: Priority | '') => void
  onSetSort: (field: SortField) => void
  onReset: () => void
  hasActiveFilters: boolean
  totalVisible: number
  total: number
}

const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: 'updatedAt', label: 'Last updated' },
  { field: 'createdAt', label: 'Date created' },
  { field: 'priority', label: 'Priority' },
]

export function FilterBar({
  filters,
  onSearch,
  onToggleStatus,
  onSetPriority,
  onSetSort,
  onReset,
  hasActiveFilters,
  totalVisible,
  total,
}: Props) {
  return (
    <div className={styles.bar}>
      <div className={styles.row}>
        {/* Search */}
        <div className={styles.searchWrapper}>
          <span className={styles.searchIcon} aria-hidden="true">
            ⌕
          </span>
          <input
            type="search"
            className={styles.search}
            placeholder="Search tasks…"
            value={filters.search}
            onChange={e => onSearch(e.target.value)}
            aria-label="Search tasks"
          />
        </div>

        {/* Priority filter */}
        <div className={styles.group}>
          <span className={styles.groupLabel}>Priority</span>
          <select
            value={filters.priority}
            onChange={e => onSetPriority(e.target.value as Priority | '')}
            className={styles.select}
            aria-label="Filter by priority"
          >
            <option value="">Any</option>
            {PRIORITIES.map(p => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className={styles.group}>
          <span className={styles.groupLabel}>Sort by</span>
          <div className={styles.sortBtns}>
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.field}
                type="button"
                className={`${styles.sortBtn} ${filters.sortField === opt.field ? styles.sortActive : ''}`}
                onClick={() => onSetSort(opt.field)}
                aria-pressed={filters.sortField === opt.field}
              >
                {opt.label}
                {filters.sortField === opt.field && (
                  <span aria-hidden="true">{filters.sortDir === 'asc' ? ' ↑' : ' ↓'}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} className={styles.resetBtn}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Status multi-select pills */}
      <div className={styles.statusRow} role="group" aria-label="Filter by status">
        <span className={styles.groupLabel}>Status</span>
        {STATUSES.map(s => {
          const active = filters.statuses.includes(s)
          return (
            <button
              key={s}
              type="button"
              className={`${styles.pill} ${active ? styles.pillActive : ''}`}
              onClick={() => onToggleStatus(s)}
              aria-pressed={active}
            >
              {s}
            </button>
          )
        })}
        {filters.statuses.length > 0 && (
          <span className={styles.statusCount}>
            {filters.statuses.length} selected
          </span>
        )}
      </div>

      {/* Result count — only show when filtered */}
      {hasActiveFilters && (
        <p className={styles.resultCount} aria-live="polite">
          Showing{' '}
          <Badge variant="primary">{totalVisible}</Badge>
          {' '}of {total} tasks
        </p>
      )}
    </div>
  )
}
