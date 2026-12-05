'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteFaq } from '@/lib/actions/faqs'
import { FaqModal } from './FaqModal'
import type { AdminFaqItem } from './types'

interface FaqsTabProps {
  faqs: AdminFaqItem[]
  query: string
  onQueryChange: (q: string) => void
  sort: string
  onSortChange: (sort: string) => void
  vis: string
  onVisChange: (vis: string) => void
}

export function FaqsTab({
  faqs,
  query,
  onQueryChange,
  sort,
  onSortChange,
  vis,
  onVisChange,
}: FaqsTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [editing, setEditing] = useState<AdminFaqItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q ? q.split(/\s+/) : []

    let list = faqs.filter((f) => {
      if (vis === 'visible' && !f.isPublished) return false
      if (vis === 'hidden' && f.isPublished) return false
      if (terms.length > 0) {
        const haystack = [f.question, f.answer].join(' ').toLowerCase()
        if (!terms.every((t) => haystack.includes(t))) return false
      }
      return true
    })

    if (sort === 'name') {
      list = [...list].sort((a, b) =>
        a.question.localeCompare(b.question, undefined, { sensitivity: 'base' })
      )
    } else if (sort === 'newest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    } else {
      list = [...list].sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.question.localeCompare(b.question, undefined, { sensitivity: 'base' })
      )
    }

    return list
  }, [faqs, query, sort, vis])

  const handleDelete = (item: AdminFaqItem) => {
    if (!window.confirm(`Delete FAQ “${item.question}”?`)) return
    setActionError('')
    startTransition(async () => {
      const result = await deleteFaq(item.id)
      if (!result.success) {
        setActionError(result.error || 'Unable to delete FAQ.')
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
            placeholder="Search questions or answers…"
            className="aw-admin-search"
            aria-label="Search FAQs"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Sort FAQs"
          >
            <option value="order">Sort: display order</option>
            <option value="name">Sort: question A–Z</option>
            <option value="newest">Sort: newest first</option>
          </select>
          <select
            value={vis}
            onChange={(e) => onVisChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter FAQs by visibility"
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
          + Add FAQ
        </button>
      </div>

      {actionError ? (
        <p className="aw-admin-error" style={{ marginBottom: 14 }}>
          {actionError}
        </p>
      ) : null}

      <div className="aw-admin-list">
        {filtered.map((f) => (
          <div key={f.id} className="aw-admin-row">
            <div className="aw-admin-row-thumb">
              <span>{f.question.charAt(0).toUpperCase() || '?'}</span>
            </div>

            <div className="aw-admin-row-info">
              <h4>{f.question}</h4>
              <p>{f.answer}</p>
            </div>

            <div className="aw-admin-tags">
              <span className="aw-admin-tag">order {f.sortOrder}</span>
              <span
                className={`aw-admin-tag ${f.isPublished ? 'aw-admin-tag-live' : ''}`}
              >
                {f.isPublished ? 'visible' : 'hidden'}
              </span>
            </div>

            <div className="aw-admin-actions">
              <button
                type="button"
                className="aw-admin-btn"
                onClick={() => setEditing(f)}
              >
                Edit
              </button>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-danger"
                disabled={pending}
                onClick={() => handleDelete(f)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 ? (
          <p className="aw-admin-empty">
            No FAQs yet{query ? ` matching “${query}”` : ''}.
          </p>
        ) : null}
      </div>

      {query.trim() || vis !== 'all' || sort !== 'order' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {faqs.length} FAQs
        </p>
      ) : null}

      {adding || editing ? (
        <FaqModal
          key={editing?.id ?? 'new'}
          faq={editing}
          onClose={() => {
            setEditing(null)
            setAdding(false)
          }}
        />
      ) : null}
    </div>
  )
}
