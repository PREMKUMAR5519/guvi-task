import { useEffect, useCallback } from 'react'

export function useUnsavedChanges(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return

    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      // Chrome requires returnValue to be set
      e.returnValue = ''
    }

    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  // Call this before any in-app close action (modal X, cancel button, etc.)
  // Returns true if it's safe to proceed, false if the user cancelled.
  const confirmDiscard = useCallback((): boolean => {
    if (!isDirty) return true
    return window.confirm('You have unsaved changes. Close without saving?')
  }, [isDirty])

  return { confirmDiscard }
}
