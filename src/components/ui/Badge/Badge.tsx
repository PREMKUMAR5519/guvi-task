import React from 'react'
import styles from './Badge.module.scss'
import { cx } from '@/lib/utils'

type Variant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'priority-high'
  | 'priority-medium'
  | 'priority-low'

interface Props {
  children: React.ReactNode
  variant?: Variant
  className?: string
}

export function Badge({ children, variant = 'default', className }: Props) {
  // CSS Modules doesn't handle kebab-case keys well as property accessors,
  // so we map through cx manually.
  const variantClass = styles[variant as keyof typeof styles]
  return (
    <span className={cx(styles.badge, variantClass, className)}>{children}</span>
  )
}
