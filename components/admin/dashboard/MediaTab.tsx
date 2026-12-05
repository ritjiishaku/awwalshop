'use client'

import { useMemo, useState } from 'react'
import type { AdminMediaAssetItem } from './types'

interface MediaTabProps {
  assets: AdminMediaAssetItem[]
  query: string
  onQueryChange: (q: string) => void
}

export function MediaTab({ assets, query, onQueryChange }: MediaTabProps) {
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'IMAGE' | 'VIDEO'>('ALL')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return assets.filter((asset) => {
      if (typeFilter !== 'ALL' && asset.mediaType !== typeFilter) return false
      if (!q) return true
      return [
        asset.altText,
        asset.caption,
        asset.product?.name,
        asset.product?.slug,
        asset.url,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    })
  }, [assets, query, typeFilter])

  const copyUrl = async (asset: AdminMediaAssetItem) => {
    try {
      await navigator.clipboard.writeText(asset.url)
      setCopiedId(asset.id)
      window.setTimeout(() => setCopiedId(null), 1600)
    } catch {
      // Fallback: ignore if clipboard unavailable
    }
  }

  return (
    <div>
      <div className="aw-admin-toolbar">
        <div className="aw-admin-list-filters">
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by product, alt text, caption or URL…"
            className="aw-admin-search"
            aria-label="Search media"
          />
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'ALL' | 'IMAGE' | 'VIDEO')
            }
            className="aw-admin-filter"
            aria-label="Filter media by type"
          >
            <option value="ALL">All types</option>
            <option value="IMAGE">Images only</option>
            <option value="VIDEO">Videos only</option>
          </select>
        </div>
      </div>

      <p className="aw-admin-intro">
        Every image and video attached to your products. Copy any URL to reuse it in Settings,
        Categories, or Collections.
      </p>

      <div className="aw-admin-list">
        {filtered.map((asset) => {
          const preview =
            asset.mediaType === 'VIDEO' ? asset.thumbnailUrl : asset.url
          return (
            <div key={asset.id} className="aw-admin-row">
              <div className="aw-admin-row-thumb">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" loading="lazy" />
                ) : (
                  <span>{asset.mediaType === 'VIDEO' ? '▶' : 'IMG'}</span>
                )}
              </div>

              <div className="aw-admin-row-info">
                <h4>
                  {asset.altText ||
                    asset.caption ||
                    asset.product?.name ||
                    'Catalogue asset'}
                </h4>
                <p>
                  {[
                    asset.product?.name || 'Unattached',
                    asset.sourceType.replace('_', ' '),
                    asset.url,
                  ].join(' · ')}
                </p>
              </div>

              <div className="aw-admin-tags">
                <span className="aw-admin-tag">{asset.mediaType}</span>
              </div>

              <div className="aw-admin-actions">
                <button
                  type="button"
                  className="aw-admin-btn"
                  onClick={() => void copyUrl(asset)}
                >
                  {copiedId === asset.id ? '✓ Copied' : 'Copy URL'}
                </button>
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aw-admin-btn aw-admin-btn-ghost"
                >
                  Open
                </a>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 ? (
          <p className="aw-admin-empty">
            No media assets yet{query ? ` matching “${query}”` : ''}. Upload images or videos when
            adding or editing a product.
          </p>
        ) : null}
      </div>

      {query.trim() || typeFilter !== 'ALL' ? (
        <p className="aw-admin-list-count">
          Showing {filtered.length} of {assets.length} media assets
        </p>
      ) : null}
    </div>
  )
}
