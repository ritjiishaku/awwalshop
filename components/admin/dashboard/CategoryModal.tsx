'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createCategory, updateCategory } from '@/lib/actions/categories'
import { slugify } from '@/lib/utils'
import { ImageField } from './ImageField'
import { useModalGuard } from './useModalGuard'
import type { AdminCategoryItem } from './types'

interface CategoryModalProps {
  category: AdminCategoryItem | null
  allCategories: AdminCategoryItem[]
  onClose: () => void
}

export function CategoryModal({
  category,
  allCategories,
  onClose,
}: CategoryModalProps) {
  const router = useRouter()
  const isNew = !category?.id
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(!isNew)

  const [name, setName] = useState(category?.name ?? '')
  const [slug, setSlug] = useState(category?.slug ?? '')
  const [parentId, setParentId] = useState(category?.parentId ?? '')
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0))
  const [description, setDescription] = useState(category?.description ?? '')
  const [imageUrl, setImageUrl] = useState(category?.imageUrl ?? '')
  const [isVisible, setIsVisible] = useState(category?.isVisible ?? true)

  const { justSaved, markDirty, markSaved, requestClose } = useModalGuard({
    pending,
    onClose,
  })

  const parentOptions = allCategories.filter((item) => item.id !== category?.id)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const resolvedSlug = (slug || slugify(name)).trim()
    const payload = {
      name: name.trim(),
      slug: resolvedSlug,
      parentId,
      sortOrder: Number(sortOrder) || 0,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      isVisible,
    }

    startTransition(async () => {
      const result = isNew
        ? await createCategory(payload)
        : await updateCategory(category!.id, payload)

      if (!result.success) {
        setError(result.error || 'Unable to save category.')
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
          <h2>{isNew ? 'Add category' : 'Edit category'}</h2>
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
            Category name *
            <input
              required
              value={name}
              onChange={(e) => {
                const next = e.target.value
                setName(next)
                if (!slugTouched) setSlug(slugify(next))
              }}
              placeholder="e.g. Fine Jewellery"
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
              placeholder="fine-jewellery"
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

          <label className="aw-admin-field aw-admin-field-wide">
            Parent category
            <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">None — top-level category</option>
              {parentOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>

          <ImageField
            label="Category image"
            value={imageUrl}
            onChange={(url) => {
              markDirty()
              setImageUrl(url)
            }}
            hint="Upload a photo, or paste a link."
          />

          <label className="aw-admin-field aw-admin-field-wide">
            Description
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short introduction shown on the category page."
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
            {pending ? 'Saving…' : isNew ? 'Create category' : 'Save changes'}
          </button>
          {justSaved ? <p className="aw-admin-saved">✓ Saved</p> : null}
          {error ? <p className="aw-admin-error">{error}</p> : null}
        </div>
      </form>
    </div>
  )
}
