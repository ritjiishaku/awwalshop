'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseModalGuardOptions {
  pending: boolean
  onClose: () => void
  autoClose?: boolean
}

/**
 * Shared save & discard guard for admin modal forms:
 * - tracks dirty state from form edits
 * - blocks backdrop/close clicks while saving
 * - prompts before discarding unsaved edits
 * - shows "✓ Saved" briefly before closing
 */
export function useModalGuard({
  pending,
  onClose,
  autoClose = true,
}: UseModalGuardOptions) {
  const [justSaved, setJustSaved] = useState(false)
  const dirtyRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const markDirty = useCallback(() => {
    dirtyRef.current = true
    setJustSaved(false)
  }, [])

  const markSaved = useCallback(() => {
    dirtyRef.current = false
    setJustSaved(true)
    if (!autoClose) return
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onCloseRef.current()
    }, 750)
  }, [autoClose])

  const requestClose = useCallback(() => {
    if (pending) return
    if (!justSaved && dirtyRef.current) {
      if (!window.confirm('Discard unsaved changes?')) return
    }
    onCloseRef.current()
  }, [pending, justSaved])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [requestClose])

  return { justSaved, markDirty, markSaved, requestClose }
}
