import React from 'react'
import styles from './Card.module.scss'
import { cx } from '@/lib/utils'

interface Props {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  // Set to true when Card is used as an interactive element
  interactive?: boolean
  padding?: 'sm' | 'md' | 'lg'
}

export function Card({
  children,
  className,
  onClick,
  interactive = false,
  padding = 'md',
}: Props) {
  if (onClick) {
    return (
      <button
        type="button"
        className={cx(styles.card, styles.interactive, styles[padding], className)}
        onClick={onClick}
      >
        {children}
      </button>
    )
  }

  return (
    <div
      className={cx(
        styles.card,
        interactive && styles.interactive,
        styles[padding],
        className,
      )}
    >
      {children}
    </div>
  )
}
