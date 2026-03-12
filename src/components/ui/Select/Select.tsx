import React, { forwardRef } from 'react'
import styles from './Select.module.scss'
import { cx } from '@/lib/utils'

export interface SelectOption {
  value: string
  label: string
}

interface Props extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: SelectOption[]
  error?: string
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, Props>(
  ({ label, options, error, placeholder, className, id, ...props }, ref) => {
    const selectId = id ?? `sel-${label.toLowerCase().replace(/\s+/g, '-')}`
    const errorId = `${selectId}-err`

    return (
      <div className={cx(styles.field, className)}>
        <label htmlFor={selectId} className={styles.label}>
          {label}
        </label>
        <div className={styles.wrapper}>
          <select
            ref={ref}
            id={selectId}
            className={cx(styles.select, error && styles.hasError)}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className={styles.arrow} aria-hidden="true">
            ▾
          </span>
        </div>
        {error && (
          <span id={errorId} role="alert" className={styles.error}>
            {error}
          </span>
        )}
      </div>
    )
  },
)

Select.displayName = 'Select'
