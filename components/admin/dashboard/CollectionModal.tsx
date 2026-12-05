'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createCollection, updateCollection } from '@/lib/actions/collections'
import { slugify } from '@/lib/utils'
import { ImageField } from './ImageField'
import { useModalGuard } from './useModalGuard'
import type { AdminCollectionItem } from './types'

interface CollectionModalProps {
  collection: AdminCollectionItem | null
  onClose: () => void
}

export function CollectionModal({ collection, onClose }: CollectionModalProps) {
  const router = useRouter()
  const isNew = !collection?.id
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(!isNew)

  const [name, setName] = useState(collection?.name ?? '')
  const [slug, setSlug] = useState(collection?.slug ?? '')
  const [sortOrder, setSortOrder] = useState(String(collection?.sortOrder ?? 0))
  const [description, setDescription] = useState(collection?.description ?? '')
  const [bannerUrl, setBannerUrl] = useState(collection?.bannerUrl ?? '')
  const [isVisible, setIsVisible] = useState(collection?.isVisible ?? true)

  const { justSaved, markDirty, markSaved, requestClose } = useModalGuard({
    pending,
    onClose,
  })

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const resolvedSlug = (slug || slugify(name)).trim()
    const payload = {
      name: name.trim(),
      slug: resolvedSlug,
      sortOrder: Number(sortOrder) || 0,
      description: description.trim(),
      bannerUrl: bannerUrl.trim(),
      isVisible,
    }

    startTransition(async () => {
      const result = isNew
        ? await createCollection(payload)
        : await updateCollection(collection!.id, payload)

      if (!result.success) {
        setError(result.error || 'Unable to save collection.')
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
          <h2>{isNew ? 'Add collection' : 'Edit collection'}</h2>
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
            Collection name *
            <input
              required
              value={name}
              onChange={(e) => {
                const next = e.target.value
                setName(next)
                if (!slugTouched) setSlug(slugify(next))
              }}
              placeholder="e.g. Signature Luxury"
            />
          </label>

          <label className="aw-admin-field">
            Slug *
            <input
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value)
              }}
              placeholder="signature-luxury"
            />
          </label>

          <label className="aw-admin-field">
            Display order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="0"
            />
          </label>

          <ImageField
            label="Banner image"
            value={bannerUrl}
            onChange={(url) => {
              markDirty()
              setBannerUrl(url)
            }}
            hint="Upload a photo, or paste a link."
          />

          <label className="aw-admin-field aw-admin-field-wide">
            Description
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this curated edit."
            />
          </label>
        </div>

        <div className="aw-admin-checks">
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            Visible on site
          </label>
        </div>

        <div className="aw-admin-form-actions">
          <button type="submit" className="aw-admin-btn" disabled={pending}>
            {pending ? 'Saving…' : isNew ? 'Create collection' : 'Save changes'}
          </button>
          {justSaved ? <p className="aw-admin-saved">✓ Saved</p> : null}
          {error ? <p className="aw-admin-error">{error}</p> : null}
        </div>
      </form>
    </div>
  )
}
