'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createFaq, updateFaq } from '@/lib/actions/faqs'
import { useModalGuard } from './useModalGuard'
import type { AdminFaqItem } from './types'

interface FaqModalProps {
  faq: AdminFaqItem | null
  onClose: () => void
}

export function FaqModal({ faq, onClose }: FaqModalProps) {
  const router = useRouter()
  const isNew = !faq?.id
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const [question, setQuestion] = useState(faq?.question ?? '')
  const [answer, setAnswer] = useState(faq?.answer ?? '')
  const [sortOrder, setSortOrder] = useState(String(faq?.sortOrder ?? 0))
  const [isPublished, setIsPublished] = useState(faq?.isPublished ?? true)

  const { justSaved, markDirty, markSaved, requestClose } = useModalGuard({
    pending,
    onClose,
  })

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const payload = {
      question: question.trim(),
      answer: answer.trim(),
      sortOrder: Number(sortOrder) || 0,
      isPublished,
    }

    startTransition(async () => {
      const result = isNew ? await createFaq(payload) : await updateFaq(faq!.id, payload)

      if (!result.success) {
        setError(result.error || 'Unable to save FAQ.')
        return
      }

      router.refresh()
      markSaved()
    })
  }

  return (
    <div
      className="aw-admin-modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        onChange={markDirty}
        className="aw-admin-modal-panel aw-admin-modal-panel-narrow"
      >
        <div className="aw-admin-modal-head">
          <h2>{isNew ? 'Add FAQ' : 'Edit FAQ'}</h2>
          <button
            type="button"
            className="aw-admin-btn aw-admin-btn-ghost"
            onClick={requestClose}
            disabled={pending}
          >
            Close
          </button>
        </div>

        <div className="aw-admin-form-grid">
          <label className="aw-admin-field aw-admin-field-wide">
            Question *
            <input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. How long does delivery take?"
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Answer *
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="The answer customers will see."
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Display order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="e.g. 1 (lower shows first)"
            />
          </label>
        </div>

        <div className="aw-admin-checks">
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Visible on site
          </label>
        </div>

        <div className="aw-admin-form-actions">
          <button type="submit" className="aw-admin-btn" disabled={pending}>
            {pending ? 'Saving…' : isNew ? 'Add FAQ' : 'Save changes'}
          </button>
          {justSaved ? <p className="aw-admin-saved">✓ Saved</p> : null}
          {error ? <p className="aw-admin-error">{error}</p> : null}
        </div>
      </form>
    </div>
  )
}
