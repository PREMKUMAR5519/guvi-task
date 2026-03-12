import React, { forwardRef } from 'react'
import styles from './TextInput.module.scss'
import { cx } from '@/lib/utils'

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  labelHidden?: boolean
}

export const TextInput = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, labelHidden, className, id, ...props }, ref) => {
    const inputId = id ?? `ti-${label.toLowerCase().replace(/\s+/g, '-')}`
    const errorId = `${inputId}-err`
    const hintId = `${inputId}-hint`

    const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

    return (
      <div className={cx(styles.field, className)}>
        <label
          htmlFor={inputId}
          className={cx(styles.label, labelHidden && styles.srOnly)}
        >
          {label}
        </label>
        {hint && (
          <span id={hintId} className={styles.hint}>
            {hint}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cx(styles.input, error && styles.hasError)}
          aria-describedby={describedBy || undefined}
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

TextInput.displayName = 'TextInput'
