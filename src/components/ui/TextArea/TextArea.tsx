import React, { forwardRef } from 'react'
import styles from './TextArea.module.scss'
import { cx } from '@/lib/utils'

interface Props extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
}

export const TextArea = forwardRef<HTMLTextAreaElement, Props>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? `ta-${label.toLowerCase().replace(/\s+/g, '-')}`
    const errorId = `${inputId}-err`

    return (
      <div className={cx(styles.field, className)}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
        {hint && <span className={styles.hint}>{hint}</span>}
        <textarea
          ref={ref}
          id={inputId}
          className={cx(styles.textarea, error && styles.hasError)}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {error && (
          <span id={errorId} role="alert" className={styles.error}>
            {error}
          </span>
        )}
      </div>
    )
  },
)

TextArea.displayName = 'TextArea'
