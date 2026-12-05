'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteProduct } from '@/lib/actions/products'
import { formatPrice, slugify } from '@/lib/utils'
import { ProductModal } from './ProductModal'
import type {
  AdminCategoryItem,
  AdminCollectionItem,
  AdminProductItem,
} from './types'

interface ProductsTabProps {
  products: AdminProductItem[]
  categories: AdminCategoryItem[]
  collections: AdminCollectionItem[]
  defaultCurrency: string
  currencySymbol: string
  query: string
  onQueryChange: (q: string) => void
  sort: string
  onSortChange: (sort: string) => void
  vis: string
  onVisChange: (vis: string) => void
}

const AVAILABILITY_LABELS: Record<AdminProductItem['availability'], string> = {
  AVAILABLE: 'in stock',
  MADE_TO_ORDER: 'made to order',
  OUT_OF_STOCK: 'sold out',
  COMING_SOON: 'coming soon',
  DISCONTINUED: 'discontinued',
}

function productDupKey(p: AdminProductItem) {
  const n = slugify(p.name)
  if (!n) return ''
  return `${n}::${p.categoryId || ''}`
}

export function ProductsTab({
  products,
  categories,
  collections,
  defaultCurrency,
  currencySymbol,
  query,
  onQueryChange,
  sort,
  onSortChange,
  vis,
  onVisChange,
}: ProductsTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [categoryFilter, setCategoryFilter] = useState('')
  const [dupsOnly, setDupsOnly] = useState(false)
  const [editing, setEditing] = useState<AdminProductItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  const duplicateKeys = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) {
      const k = productDupKey(p)
      if (!k) continue
      counts.set(k, (counts.get(k) || 0) + 1)
    }
    return new Set(
      [...counts.entries()].filter(([, count]) => count > 1).map(([k]) => k)
    )
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q ? q.split(/\s+/) : []

    let list = products.filter((p) => {
      if (vis === 'visible' && p.status !== 'PUBLISHED') return false
      if (vis === 'hidden' && p.status !== 'DRAFT') return false
      if (categoryFilter && p.categoryId !== categoryFilter) return false
      if (dupsOnly && !duplicateKeys.has(productDupKey(p))) return false
      if (terms.length > 0) {
        const haystack = [
          p.name,
          p.categoryName,
          p.sku,
          p.slug,
          p.material,
          p.colour,
          p.size,
        ]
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
    } else if (sort === 'price-asc') {
      list = [...list].sort(
        (a, b) =>
          (a.discountPrice ?? a.regularPrice) - (b.discountPrice ?? b.regularPrice)
      )
    } else if (sort === 'price-desc') {
      list = [...list].sort(
        (a, b) =>
          (b.discountPrice ?? b.regularPrice) - (a.discountPrice ?? a.regularPrice)
      )
    }

    return list
  }, [products, query, vis, categoryFilter, dupsOnly, duplicateKeys, sort])

  const handleDelete = (product: AdminProductItem) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    setActionError('')
    startTransition(async () => {
      const result = await deleteProduct(product.id)
      if (!result.success) {
        setActionError(result.error || 'Unable to delete product.')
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
            placeholder="Search name, category, SKU, material…"
            className="aw-admin-search"
            aria-label="Search products"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Sort products"
          >
            <option value="newest">Sort: newest first</option>
            <option value="name">Sort: name A–Z</option>
            <option value="price-asc">Sort: price low–high</option>
            <option value="price-desc">Sort: price high–low</option>
          </select>
          <select
            value={vis}
            onChange={(e) => onVisChange(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter products by visibility"
          >
            <option value="all">All</option>
            <option value="visible">Visible only</option>
            <option value="hidden">Hidden only</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="aw-admin-filter"
            aria-label="Filter products by category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.parentId ? `— ${cat.name}` : cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="aw-admin-btn"
          onClick={() => setAdding(true)}
        >
          + Add product
        </button>
      </div>

      {duplicateKeys.size > 0 || dupsOnly ? (
        <div className="aw-admin-dup-banner" role="status">
          <span>
            {duplicateKeys.size > 0
              ? `⚠ ${duplicateKeys.size} product ${
                  duplicateKeys.size === 1 ? 'name looks' : 'names look'
                } like duplicates (same name + category).`
              : '✓ No duplicate product names left.'}
          </span>
          <button
            type="button"
            className="aw-admin-btn aw-admin-btn-ghost"
            onClick={() => setDupsOnly((v) => !v)}
          >
            {dupsOnly ? 'Show all products' : 'Show only duplicates'}
          </button>
        </div>
      ) : null}

      {actionError ? (
        <p className="aw-admin-error" style={{ marginBottom: 14 }}>
          {actionError}
        </p>
      ) : null}

      <div className="aw-admin-list">
        {filtered.map((p) => {
          const thumb = p.media[0]?.url
          const priceDisplay = p.showPrice
            ? formatPrice(p.discountPrice ?? p.regularPrice, { symbol: currencySymbol })
            : 'price hidden'

          return (
            <div key={p.id} className="aw-admin-row">
              <div className="aw-admin-row-thumb">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" loading="lazy" />
                ) : (
                  <span>{p.name.charAt(0).toUpperCase() || '?'}</span>
                )}
              </div>

              <div className="aw-admin-row-info">
                <h4>{p.name}</h4>
                <p>
                  {[p.categoryName || 'Uncategorised', p.sku, p.slug]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>

              <div className="aw-admin-tags">
                <span className="aw-admin-tag">{priceDisplay}</span>
                <span
                  className={`aw-admin-tag ${
                    p.status === 'PUBLISHED' ? 'aw-admin-tag-live' : ''
                  }`}
                >
                  {p.status === 'PUBLISHED' ? 'visible' : 'hidden'}
                </span>
                <span className="aw-admin-tag">
                  {AVAILABILITY_LABELS[p.availability] || p.availability}
                </span>
                {p.isFeatured ? <span className="aw-admin-tag">featured</span> : null}
                {duplicateKeys.has(productDupKey(p)) ? (
                  <span
                    className="aw-admin-tag aw-admin-tag-warn"
                    title="Another product has this name in this category"
                  >
                    duplicate name
                  </span>
                ) : null}
              </div>

              <div className="aw-admin-actions">
                <button
                  type="button"
                  className="aw-admin-btn"
                  onClick={() => setEditing(p)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="aw-admin-btn aw-admin-btn-danger"
                  disabled={pending}
                  onClick={() => handleDelete(p)}
                >
                  Delete
                </button>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 ? (
          <p className="aw-admin-empty">
            {dupsOnly
              ? 'No duplicate products — nice.'
              : `No products found${query ? ` for “${query}”` : ''}.`}
          </p>
        ) : null}
      </div>

      {query.trim() || vis !== 'all' || categoryFilter || dupsOnly || sort !== 'newest' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {products.length} products
        </p>
      ) : null}

      {adding || editing ? (
        <ProductModal
          key={editing?.id ?? 'new'}
          product={editing}
          allProducts={products}
          categories={categories}
          collections={collections}
          defaultCurrency={defaultCurrency}
          onClose={() => {
            setEditing(null)
            setAdding(false)
          }}
        />
      ) : null}
    </div>
  )
}
