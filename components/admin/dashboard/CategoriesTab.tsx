'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCategory } from '@/lib/actions/categories'
import { CategoryModal } from './CategoryModal'
import type { AdminCategoryItem } from './types'

interface CategoriesTabProps {
  categories: AdminCategoryItem[]
  query: string
  onQueryChange: (q: string) => void
  sort: string
  onSortChange: (sort: string) => void
  vis: string
  onVisChange: (vis: string) => void
}

export function CategoriesTab({
  categories,
  query,
  onQueryChange,
  sort,
  onSortChange,
  vis,
  onVisChange,
}: CategoriesTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q ? q.split(/\s+/) : []

    const matching = categories.filter((c) => {
      if (vis === 'visible' && !c.isVisible) return false
      if (vis === 'hidden' && c.isVisible) return false
      if (terms.length > 0) {
        const haystack = [c.name, c.slug, c.parentName, c.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!terms.every((t) => haystack.includes(t))) return false
      }
      return true
    })

    if (sort === 'name') {
      return [...matching].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      )
    }

    if (sort === 'newest') {
      return [...matching].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }

    // Default: display order with parent -> children grouping when unfiltered
    const byOrder = (a: AdminCategoryItem, b: AdminCategoryItem) =>
      a.sortOrder - b.sortOrder ||
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

    const ordered: AdminCategoryItem[] = []
    const parents = matching.filter((c) => !c.parentId).sort(byOrder)
    for (const parent of parents) {
      ordered.push(parent)
      for (const child of matching.filter((c) => c.parentId === parent.id).sort(byOrder)) {
        ordered.push(child)
      }
    }
    for (const item of matching.sort(byOrder)) {
      if (!ordered.some((o) => o.id === item.id)) ordered.push(item)
    }
    return ordered
  }, [categories, query, sort, vis])

  const handleDelete = (cat: AdminCategoryItem) => {
    if (
      !window.confirm(
        `Delete "${cat.name}"? Products in this category will become uncategorised.`
      )
    ) {
      return
    }
    setActionError('')
    startTransition(async () => {
      const result = await deleteCategory(cat.id)
      if (!result.success) {
        setActionError(result.error || 'Unable to delete category.')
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
            placeholder="Search categories by name or slug…"
            className="aw-admin-search"
            aria-label="Search categories"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Sort categories"
          >
            <option value="order">Sort: display order</option>
            <option value="name">Sort: name A–Z</option>
            <option value="newest">Sort: newest first</option>
          </select>
          <select
            value={vis}
            onChange={(e) => onVisChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter categories by visibility"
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
          + Add category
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
              {c.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.imageUrl} alt="" loading="lazy" />
              ) : (
                <span>{c.name.charAt(0).toUpperCase() || '?'}</span>
              )}
            </div>

            <div className="aw-admin-row-info">
              <h4>{c.parentId ? `— ${c.name}` : c.name}</h4>
              <p>
                {[
                  c.parentName ? `Parent: ${c.parentName}` : 'Top-level',
                  `/${c.slug}`,
                  `${c.productCount} ${c.productCount === 1 ? 'product' : 'products'}`,
                ].join(' · ')}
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
            No categories yet{query ? ` matching “${query}”` : ''}.
          </p>
        ) : null}
      </div>

      {query.trim() || vis !== 'all' || sort !== 'order' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {categories.length} categories
        </p>
      ) : null}

      {adding || editing ? (
        <CategoryModal
          key={editing?.id ?? 'new'}
          category={editing}
          allCategories={categories}
          onClose={() => {
            setEditing(null)
            setAdding(false)
          }}
        />
      ) : null}
    </div>
  )
}
