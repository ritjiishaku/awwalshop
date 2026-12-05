'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteTestimonial } from '@/lib/actions/testimonials'
import { TestimonialModal } from './TestimonialModal'
import type { AdminTestimonialItem } from './types'

interface TestimonialsTabProps {
  testimonials: AdminTestimonialItem[]
  query: string
  onQueryChange: (q: string) => void
  sort: string
  onSortChange: (sort: string) => void
  vis: string
  onVisChange: (vis: string) => void
}

export function TestimonialsTab({
  testimonials,
  query,
  onQueryChange,
  sort,
  onSortChange,
  vis,
  onVisChange,
}: TestimonialsTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [editing, setEditing] = useState<AdminTestimonialItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q ? q.split(/\s+/) : []

    let list = testimonials.filter((t) => {
      if (vis === 'visible' && !t.isPublished) return false
      if (vis === 'hidden' && t.isPublished) return false
      if (terms.length > 0) {
        const haystack = [t.customerName, t.testimonialText]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!terms.every((term) => haystack.includes(term))) return false
      }
      return true
    })

    if (sort === 'name') {
      list = [...list].sort((a, b) =>
        a.customerName.localeCompare(b.customerName, undefined, {
          sensitivity: 'base',
        })
      )
    } else if (sort === 'newest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    } else {
      list = [...list].sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.customerName.localeCompare(b.customerName, undefined, {
            sensitivity: 'base',
          })
      )
    }

    return list
  }, [testimonials, query, sort, vis])

  const handleDelete = (item: AdminTestimonialItem) => {
    if (!window.confirm(`Delete testimonial from "${item.customerName}"?`)) return
    setActionError('')
    startTransition(async () => {
      const result = await deleteTestimonial(item.id)
      if (!result.success) {
        setActionError(result.error || 'Unable to delete testimonial.')
        return
      }
      router.refresh()
    })
  }

  return (
    <div>
      <div className="aw-admin-toolbar">
        <div className="aw-admin-list-filters">
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search name or message…"
            className="aw-admin-search"
            aria-label="Search testimonials"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Sort testimonials"
          >
            <option value="order">Sort: display order</option>
            <option value="name">Sort: name A–Z</option>
            <option value="newest">Sort: newest first</option>
          </select>
          <select
            value={vis}
            onChange={(e) => onVisChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter testimonials by visibility"
          >
            <option value="all">All</option>
            <option value="visible">Visible only</option>
            <option value="hidden">Hidden only</option>
          </select>
        </div>

        <button
          type="button"
          className="aw-admin-btn"
          onClick={() => setAdding(true)}
        >
          + Add testimonial
        </button>
      </div>

      {actionError ? (
        <p className="aw-admin-error" style={{ marginBottom: 14 }}>
          {actionError}
        </p>
      ) : null}

      <div className="aw-admin-list">
        {filtered.map((t) => (
          <div key={t.id} className="aw-admin-row">
            <div className="aw-admin-row-thumb">
              {t.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.imageUrl} alt="" loading="lazy" />
              ) : (
                <span>{t.customerName.charAt(0).toUpperCase() || '?'}</span>
              )}
            </div>

            <div className="aw-admin-row-info">
              <h4>{t.customerName}</h4>
              <p>
                {t.rating ? `${t.rating}★` : 'no rating'} · order {t.sortOrder}
              </p>
              <blockquote className="aw-admin-row-quote">
                “{t.testimonialText}”
              </blockquote>
            </div>

            <div className="aw-admin-tags">
              <span
                className={`aw-admin-tag ${t.isPublished ? 'aw-admin-tag-live' : ''}`}
              >
                {t.isPublished ? 'visible' : 'hidden'}
              </span>
            </div>

            <div className="aw-admin-actions">
              <button
                type="button"
                className="aw-admin-btn"
                onClick={() => setEditing(t)}
              >
                Edit
              </button>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-danger"
                disabled={pending}
                onClick={() => handleDelete(t)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 ? (
          <p className="aw-admin-empty">
            No testimonials yet{query ? ` for “${query}”` : ''}.
          </p>
        ) : null}
      </div>

      {query.trim() || vis !== 'all' || sort !== 'order' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {testimonials.length} testimonials
        </p>
      ) : null}

      {adding || editing ? (
        <TestimonialModal
          key={editing?.id ?? 'new'}
          testimonial={editing}
          onClose={() => {
            setEditing(null)
            setAdding(false)
          }}
        />
      ) : null}
    </div>
  )
}
