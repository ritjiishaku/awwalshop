'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCollection } from '@/lib/actions/collections'
import { CollectionModal } from './CollectionModal'
import type { AdminCollectionItem } from './types'

interface CollectionsTabProps {
  collections: AdminCollectionItem[]
  query: string
  onQueryChange: (q: string) => void
  sort: string
  onSortChange: (sort: string) => void
  vis: string
  onVisChange: (vis: string) => void
}

export function CollectionsTab({
  collections,
  query,
  onQueryChange,
  sort,
  onSortChange,
  vis,
  onVisChange,
}: CollectionsTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [editing, setEditing] = useState<AdminCollectionItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q ? q.split(/\s+/) : []

    let list = collections.filter((c) => {
      if (vis === 'visible' && !c.isVisible) return false
      if (vis === 'hidden' && c.isVisible) return false
      if (terms.length > 0) {
        const haystack = [c.name, c.slug, c.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!terms.every((t) => haystack.includes(t))) return false
      }
      return true
    })

    if (sort === 'name') {
      list = [...list].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      )
    } else if (sort === 'newest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    } else {
      list = [...list].sort(
        (a, b) =>
          a.sortOrder - b.sortOrder ||
          a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      )
    }

    return list
  }, [collections, query, sort, vis])

  const handleDelete = (col: AdminCollectionItem) => {
    if (!window.confirm(`Delete "${col.name}"?`)) return
    setActionError('')
    startTransition(async () => {
      const result = await deleteCollection(col.id)
      if (!result.success) {
        setActionError(result.error || 'Unable to delete collection.')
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
            placeholder="Search collections by name or description…"
            className="aw-admin-search"
            aria-label="Search collections"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Sort collections"
          >
            <option value="order">Sort: display order</option>
            <option value="name">Sort: name A–Z</option>
            <option value="newest">Sort: newest first</option>
          </select>
          <select
            value={vis}
            onChange={(e) => onVisChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter collections by visibility"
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
          + Add collection
        </button>
      </div>

      {actionError ? (
        <p className="aw-admin-error" style={{ marginBottom: 14 }}>
          {actionError}
        </p>
      ) : null}

      <div className="aw-admin-list">
        {filtered.map((c) => (
          <div key={c.id} className="aw-admin-row">
            <div className="aw-admin-row-thumb">
              {c.bannerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.bannerUrl} alt="" loading="lazy" />
              ) : (
                <span>{c.name.charAt(0).toUpperCase() || '?'}</span>
              )}
            </div>

            <div className="aw-admin-row-info">
              <h4>{c.name}</h4>
              <p>
                {[
                  `/${c.slug}`,
                  `${c.productCount} ${c.productCount === 1 ? 'piece' : 'pieces'}`,
                  c.description,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>

            <div className="aw-admin-tags">
              <span className="aw-admin-tag">order {c.sortOrder}</span>
              <span
                className={`aw-admin-tag ${c.isVisible ? 'aw-admin-tag-live' : ''}`}
              >
                {c.isVisible ? 'visible' : 'hidden'}
              </span>
            </div>

            <div className="aw-admin-actions">
              <button
                type="button"
                className="aw-admin-btn"
                onClick={() => setEditing(c)}
              >
                Edit
              </button>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-danger"
                disabled={pending}
                onClick={() => handleDelete(c)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 ? (
          <p className="aw-admin-empty">
            No collections yet{query ? ` matching “${query}”` : ''}.
          </p>
        ) : null}
      </div>

      {query.trim() || vis !== 'all' || sort !== 'order' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {collections.length} collections
        </p>
      ) : null}

      {adding || editing ? (
        <CollectionModal
          key={editing?.id ?? 'new'}
          collection={editing}
          onClose={() => {
            setEditing(null)
            setAdding(false)
          }}
        />
      ) : null}
    </div>
  )
}
