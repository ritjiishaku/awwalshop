'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createTestimonial, updateTestimonial } from '@/lib/actions/testimonials'
import { ImageField } from './ImageField'
import { useModalGuard } from './useModalGuard'
import type { AdminTestimonialItem } from './types'

interface TestimonialModalProps {
  testimonial: AdminTestimonialItem | null
  onClose: () => void
}

export function TestimonialModal({ testimonial, onClose }: TestimonialModalProps) {
  const router = useRouter()
  const isNew = !testimonial?.id
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const [customerName, setCustomerName] = useState(testimonial?.customerName ?? '')
  const [testimonialText, setTestimonialText] = useState(
    testimonial?.testimonialText ?? ''
  )
  const [rating, setRating] = useState(String(testimonial?.rating ?? 5))
  const [sortOrder, setSortOrder] = useState(String(testimonial?.sortOrder ?? 0))
  const [imageUrl, setImageUrl] = useState(testimonial?.imageUrl ?? '')
  const [isPublished, setIsPublished] = useState(testimonial?.isPublished ?? true)

  const { justSaved, markDirty, markSaved, requestClose } = useModalGuard({
    pending,
    onClose,
  })

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const payload = {
      customerName: customerName.trim(),
      testimonialText: testimonialText.trim(),
      rating: Number(rating) || 5,
      sortOrder: Number(sortOrder) || 0,
      imageUrl: imageUrl.trim(),
      isPublished,
    }

    startTransition(async () => {
      const result = isNew
        ? await createTestimonial(payload)
        : await updateTestimonial(testimonial!.id, payload)

      if (!result.success) {
        setError(result.error || 'Unable to save testimonial.')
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
          <h2>{isNew ? 'Add testimonial' : 'Edit testimonial'}</h2>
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
            Name *
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Amina O."
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Message *
            <textarea
              rows={3}
              required
              value={testimonialText}
              onChange={(e) => setTestimonialText(e.target.value)}
              placeholder="What did they say?"
            />
          </label>

          <label className="aw-admin-field">
            Rating (1–5)
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </label>

          <label className="aw-admin-field">
            Display order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="e.g. 1 (lower shows first)"
            />
          </label>

          <ImageField
            label="Customer photo (optional)"
            value={imageUrl}
            onChange={(url) => {
              markDirty()
              setImageUrl(url)
            }}
            hint="Optional — upload a photo or paste a link."
          />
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
            {pending ? 'Saving…' : isNew ? 'Add testimonial' : 'Save changes'}
          </button>
          {justSaved ? <p className="aw-admin-saved">✓ Saved</p> : null}
          {error ? <p className="aw-admin-error">{error}</p> : null}
        </div>
      </form>
    </div>
  )
}
