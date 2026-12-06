'use client'

import { useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createProduct, updateProduct } from '@/lib/actions/products'
import {
  detectMediaSource,
  getGoogleDriveFileId,
  normalizeGoogleDriveImageUrl,
  slugify,
} from '@/lib/utils'
import { useModalGuard } from './useModalGuard'
import prepareImageForUpload from './prepareImageForUpload'
import type {
  AdminCategoryItem,
  AdminCollectionItem,
  AdminProductItem,
  AdminProductMediaItem,
  AdminProductVariantItem,
} from './types'

interface ProductModalProps {
  product: AdminProductItem | null
  allProducts: AdminProductItem[]
  categories: AdminCategoryItem[]
  collections: AdminCollectionItem[]
  defaultCurrency: string
  onClose: () => void
}

const AVAILABILITY_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'MADE_TO_ORDER', label: 'Made to order' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
  { value: 'COMING_SOON', label: 'Coming soon' },
  { value: 'DISCONTINUED', label: 'Discontinued' },
] as const

function orderedCategories(categories: AdminCategoryItem[]) {
  const result: { id: string; label: string }[] = []
  const parents = categories.filter((c) => !c.parentId)

  for (const parent of parents) {
    result.push({ id: parent.id, label: parent.name })
    for (const child of categories.filter((c) => c.parentId === parent.id)) {
      result.push({ id: child.id, label: `— ${child.name}` })
    }
  }
  for (const cat of categories) {
    if (!result.some((item) => item.id === cat.id)) {
      result.push({ id: cat.id, label: cat.name })
    }
  }
  return result
}

export function ProductModal({
  product,
  allProducts,
  categories,
  collections,
  defaultCurrency,
  onClose,
}: ProductModalProps) {
  const router = useRouter()
  const isNew = !product?.id
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [uploading, setUploading] = useState(false)
  const [importingDriveIndex, setImportingDriveIndex] = useState<number | null>(null)
  const [uploadError, setUploadError] = useState('')
  const [confirmedDup, setConfirmedDup] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(product?.name ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [sku, setSku] = useState(product?.sku ?? '')
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '')
  const [regularPrice, setRegularPrice] = useState(
    product ? String(product.regularPrice) : ''
  )
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice != null ? String(product.discountPrice) : ''
  )
  const [currency, setCurrency] = useState(product?.currency || defaultCurrency || 'NGN')
  const [availability, setAvailability] = useState<AdminProductItem['availability']>(
    product?.availability ?? 'AVAILABLE'
  )
  const [material, setMaterial] = useState(product?.material ?? '')
  const [colour, setColour] = useState(product?.colour ?? '')
  const [size, setSize] = useState(product?.size ?? '')
  const [weight, setWeight] = useState(product?.weight ?? '')
  const [processingTime, setProcessingTime] = useState(product?.processingTime ?? '')
  const [deliveryInfo, setDeliveryInfo] = useState(product?.deliveryInfo ?? '')
  const [shortDescription, setShortDescription] = useState(
    product?.shortDescription ?? ''
  )
  const [fullDescription, setFullDescription] = useState(
    product?.fullDescription ?? ''
  )
  const [isVisible, setIsVisible] = useState(
    product ? product.status === 'PUBLISHED' : true
  )
  const [showPrice, setShowPrice] = useState(product?.showPrice ?? true)
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false)
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? false)
  const [collectionIds, setCollectionIds] = useState<string[]>(
    product?.collectionIds ?? []
  )
  const [media, setMedia] = useState<AdminProductMediaItem[]>(
    product?.media ?? []
  )
  const [variants, setVariants] = useState<AdminProductVariantItem[]>(
    product?.variants ?? []
  )
  const [customAttributes, setCustomAttributes] = useState<
    { name: string; value: string }[]
  >(product?.customAttributes ?? [])
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? '')
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription ?? '')
  const [seoImage, setSeoImage] = useState(product?.seoImage ?? '')

  const { justSaved, markDirty, markSaved, requestClose } = useModalGuard({
    pending: pending || uploading || importingDriveIndex !== null,
    onClose,
  })

  const categoryOptions = useMemo(() => orderedCategories(categories), [categories])

  const duplicateMatches = useMemo(() => {
    const normalized = slugify(name)
    if (!normalized) return []
    return allProducts.filter(
      (item) =>
        item.id !== product?.id &&
        slugify(item.name) === normalized &&
        (item.categoryId || '') === (categoryId || '')
    )
  }, [allProducts, product?.id, name, categoryId])

  const showDupWarning = duplicateMatches.length > 0 && !confirmedDup

  const handleUploadFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setUploadError('')
    markDirty()

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', await prepareImageForUpload(file))
        const res = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: fd,
        })
        const data = (await res.json()) as {
          url?: string
          publicId?: string
          thumbnailUrl?: string | null
          mediaType?: 'IMAGE' | 'VIDEO'
          error?: string
        }

        if (!res.ok || !data.url) {
          setUploadError(data.error || `Could not upload ${file.name}.`)
          continue
        }

        setMedia((prev) => [
          ...prev,
          {
            mediaType: data.mediaType ?? 'IMAGE',
            sourceType: 'UPLOAD',
            url: data.url!,
            thumbnailUrl: data.thumbnailUrl ?? '',
            altText: '',
            caption: '',
            sortOrder: prev.length,
            isPrimary: prev.length === 0,
            publicId: data.publicId ?? '',
          },
        ])
      }
    } catch {
      setUploadError('Network error during media upload.')
    } finally {
      event.target.value = ''
      setUploading(false)
    }
  }

  const handleImportDriveImage = async (index: number) => {
    const item = media[index]
    if (!item || !getGoogleDriveFileId(item.url)) return

    setImportingDriveIndex(index)
    setUploadError('')
    markDirty()

    try {
      const response = await fetch('/api/admin/media/import-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url }),
      })
      const payload = (await response.json()) as {
        url?: string
        publicId?: string
        thumbnailUrl?: string | null
        error?: string
      }

      if (!response.ok || !payload.url) {
        setUploadError(payload.error || 'Could not import this Google Drive image.')
        return
      }

      updateMediaItem(index, {
        url: payload.url,
        sourceType: 'UPLOAD',
        mediaType: 'IMAGE',
        thumbnailUrl: payload.thumbnailUrl ?? '',
        publicId: payload.publicId ?? '',
      })
    } catch {
      setUploadError('Could not import the Drive image. Check your connection and try again.')
    } finally {
      setImportingDriveIndex(null)
    }
  }

  const updateMediaItem = (index: number, patch: Partial<AdminProductMediaItem>) => {
    markDirty()
    setMedia((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    )
  }

  const handleMediaUrlInput = (index: number, url: string) => {
    const normalizedUrl = normalizeGoogleDriveImageUrl(url)
    const detected = detectMediaSource(normalizedUrl)
    const sourceType =
      detected === 'YOUTUBE' || detected === 'VIMEO' ? detected : 'EXTERNAL_URL'
    const mediaType =
      detected === 'YOUTUBE' || detected === 'VIMEO' || detected === 'VIDEO'
        ? 'VIDEO'
        : 'IMAGE'
    updateMediaItem(index, { url: normalizedUrl, sourceType, mediaType })
  }

  const setPrimaryMedia = (index: number) => {
    markDirty()
    setMedia((prev) => prev.map((item, idx) => ({ ...item, isPrimary: idx === index })))
  }

  const removeMediaItem = (index: number) => {
    markDirty()
    setMedia((prev) => {
      const next = prev.filter((_, idx) => idx !== index)
      if (next.length > 0 && !next.some((item) => item.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true }
      }
      return next
    })
  }

  const toggleCollection = (id: string) => {
    markDirty()
    setCollectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const submitProduct = (forceSave = false) => {
    setError('')

    if (duplicateMatches.length > 0 && !confirmedDup && !forceSave) {
      return
    }

    const resolvedSlug = (slug || slugify(name)).trim()
    const payload = {
      name: name.trim(),
      slug: resolvedSlug,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      sku: sku.trim(),
      categoryId,
      regularPrice: regularPrice === '' ? 0 : Number(regularPrice),
      discountPrice: discountPrice === '' ? null : Number(discountPrice),
      currency,
      showPrice,
      material: material.trim(),
      colour: colour.trim(),
      size: size.trim(),
      weight: weight.trim(),
      processingTime: processingTime.trim(),
      deliveryInfo: deliveryInfo.trim(),
      customAttributes: customAttributes.filter(
        (item) => item.name.trim() && item.value.trim()
      ),
      status: isVisible ? ('PUBLISHED' as const) : ('DRAFT' as const),
      availability,
      isFeatured,
      isNewArrival,
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      seoImage: seoImage.trim(),
      collectionIds,
      variants: variants
        .filter((v) => v.name.trim() && v.value.trim())
        .map((v, index) => ({
          ...v,
          priceModifier: Number(v.priceModifier) || 0,
          sortOrder: index,
        })),
      media: media
        .filter((m) => m.url.trim().length > 0)
        .map((m, index) => ({ ...m, sortOrder: index })),
    }

    startTransition(async () => {
      const result = isNew
        ? await createProduct(payload)
        : await updateProduct(product!.id, payload)

      if (!result.success) {
        setError(result.error || 'Unable to save product.')
        return
      }

      router.refresh()
      markSaved()
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitProduct(false)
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
        className="aw-admin-modal-panel"
      >
        <div className="aw-admin-modal-head">
          <h2>{isNew ? 'Add product' : 'Edit product'}</h2>
          <button
            type="button"
            className="aw-admin-btn aw-admin-btn-ghost"
            onClick={requestClose}
            disabled={pending || uploading || importingDriveIndex !== null}
          >
            Close
          </button>
        </div>

        <div className="aw-admin-form-grid">
          <label className="aw-admin-field aw-admin-field-wide">
            Name *
            <input
              required
              value={name}
              onChange={(e) => {
                const next = e.target.value
                setName(next)
                setConfirmedDup(false)
                if (!slugTouched) setSlug(slugify(next))
              }}
              placeholder="e.g. Aurelia Diamond Halo Ring"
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
              placeholder="aurelia-diamond-halo-ring"
            />
          </label>

          <label className="aw-admin-field">
            SKU
            <input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="AW-JW-RNG-001"
            />
          </label>

          <label className="aw-admin-field">
            Price *
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              placeholder="e.g. 125000"
            />
          </label>

          <label className="aw-admin-field">
            Discount price (optional)
            <input
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="Leave blank if none"
            />
          </label>

          <label className="aw-admin-field">
            Category
            <select
              value={categoryId}
              onChange={(e) => {
                setConfirmedDup(false)
                setCategoryId(e.target.value)
              }}
            >
              <option value="">Uncategorised</option>
              {categoryOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="aw-admin-field">
            Availability
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as AdminProductItem['availability'])
              }
            >
              {AVAILABILITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="aw-admin-field">
            Currency
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="NGN">NGN (₦)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </label>

          <label className="aw-admin-field">
            Material
            <input
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="e.g. 18k Champagne Gold"
            />
          </label>

          <label className="aw-admin-field">
            Colour
            <input
              value={colour}
              onChange={(e) => setColour(e.target.value)}
              placeholder="e.g. Champagne Gold"
            />
          </label>

          <label className="aw-admin-field">
            Size
            <input
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="e.g. Sizes 6–10"
            />
          </label>

          <label className="aw-admin-field">
            Weight
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 4.8g"
            />
          </label>

          <label className="aw-admin-field">
            Processing time
            <input
              value={processingTime}
              onChange={(e) => setProcessingTime(e.target.value)}
              placeholder="e.g. 3–5 working days"
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Delivery note
            <input
              value={deliveryInfo}
              onChange={(e) => setDeliveryInfo(e.target.value)}
              placeholder="e.g. Complimentary insured delivery within Nigeria"
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Short description
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="A concise summary shown on catalogue cards."
            />
          </label>

          <label className="aw-admin-field aw-admin-field-wide">
            Full description
            <textarea
              rows={3}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Describe the piece — materials, craftsmanship, what makes it special."
            />
          </label>
        </div>

        {/* Media */}
        <div className="aw-admin-subpanel">
          <div className="aw-admin-subpanel-head">
            <h3>Images &amp; video ({media.length})</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || importingDriveIndex !== null}
              >
                {uploading ? 'Uploading…' : '+ Upload file'}
              </button>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-ghost aw-admin-btn-sm"
                onClick={() => {
                  markDirty()
                  setMedia((prev) => [
                    ...prev,
                    {
                      mediaType: 'IMAGE',
                      sourceType: 'EXTERNAL_URL',
                      url: '',
                      thumbnailUrl: '',
                      altText: '',
                      caption: '',
                      sortOrder: prev.length,
                      isPrimary: prev.length === 0,
                      publicId: '',
                    },
                  ])
                }}
              >
                + Paste URL
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={handleUploadFiles}
                hidden
              />
            </div>
          </div>

          {uploadError ? (
            <p className="aw-admin-error" style={{ marginBottom: 8 }}>
              {uploadError}
            </p>
          ) : null}

          {media.length === 0 ? (
            <p className="aw-admin-field-hint" style={{ marginTop: 0 }}>
              Upload product photos or videos, or paste a public image/Google Drive, YouTube, or Vimeo link.
            </p>
          ) : (
            media.map((item, index) => (
              <div key={item.id || `media-${index}`} className="aw-admin-subcard">
                <div className="aw-admin-row-thumb" style={{ width: 56, height: 56 }}>
                  {item.url && item.mediaType === 'IMAGE' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={normalizeGoogleDriveImageUrl(item.url)} alt="" />
                  ) : (
                    <span>{item.mediaType === 'VIDEO' ? '▶' : 'IMG'}</span>
                  )}
                </div>
                <div style={{ flex: '1 1 220px', minWidth: 0, display: 'grid', gap: 6 }}>
                  <input
                    className="aw-admin-search"
                    style={{ maxWidth: 'none', minHeight: 38, padding: '6px 10px' }}
                    value={item.url}
                    onChange={(e) => handleMediaUrlInput(index, e.target.value)}
                    placeholder="Public image or Google Drive link, or YouTube/Vimeo link"
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <label className="aw-admin-check" style={{ padding: '4px 10px' }}>
                      <input
                        type="radio"
                        name="aw-primary-media"
                        checked={item.isPrimary}
                        onChange={() => setPrimaryMedia(index)}
                        disabled={uploading || importingDriveIndex !== null}
                      />
                      Primary
                    </label>
                    <select
                      className="aw-admin-filter"
                      style={{ minHeight: 34, padding: '4px 8px', fontSize: '0.76rem' }}
                      value={item.mediaType}
                      disabled={uploading || importingDriveIndex !== null}
                      onChange={(e) =>
                        updateMediaItem(index, {
                          mediaType: e.target.value as 'IMAGE' | 'VIDEO',
                        })
                      }
                    >
                      <option value="IMAGE">Image</option>
                      <option value="VIDEO">Video</option>
                    </select>
                    {item.mediaType === 'IMAGE' && getGoogleDriveFileId(item.url) ? (
                      <button
                        type="button"
                        className="aw-admin-btn aw-admin-btn-ghost aw-admin-btn-sm"
                        disabled={uploading || importingDriveIndex !== null}
                        onClick={() => void handleImportDriveImage(index)}
                      >
                        {importingDriveIndex === index ? 'Importing…' : 'Import to Blob'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="aw-admin-btn aw-admin-btn-danger aw-admin-btn-sm"
                      style={{ marginLeft: 'auto' }}
                      onClick={() => removeMediaItem(index)}
                      disabled={uploading || importingDriveIndex !== null}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Variants */}
        <div className="aw-admin-subpanel">
          <div className="aw-admin-subpanel-head">
            <h3>Variants ({variants.length})</h3>
            <button
              type="button"
              className="aw-admin-btn aw-admin-btn-ghost aw-admin-btn-sm"
              onClick={() => {
                markDirty()
                setVariants((prev) => [
                  ...prev,
                  {
                    name: '',
                    value: '',
                    priceModifier: 0,
                    availability: 'AVAILABLE',
                    sortOrder: prev.length,
                  },
                ])
              }}
            >
              + Add variant
            </button>
          </div>

          {variants.length === 0 ? (
            <p className="aw-admin-field-hint" style={{ marginTop: 0 }}>
              Optional — add ring sizes, metals, or colour options.
            </p>
          ) : (
            variants.map((variant, index) => (
              <div key={variant.id || `var-${index}`} className="aw-admin-subcard">
                <input
                  className="aw-admin-search"
                  style={{ flex: '1 1 110px', minHeight: 38, padding: '6px 10px' }}
                  placeholder="Option (e.g. Size)"
                  value={variant.name}
                  onChange={(e) => {
                    markDirty()
                    const val = e.target.value
                    setVariants((prev) =>
                      prev.map((v, i) => (i === index ? { ...v, name: val } : v))
                    )
                  }}
                />
                <input
                  className="aw-admin-search"
                  style={{ flex: '1 1 110px', minHeight: 38, padding: '6px 10px' }}
                  placeholder="Value (e.g. Size 9)"
                  value={variant.value}
                  onChange={(e) => {
                    markDirty()
                    const val = e.target.value
                    setVariants((prev) =>
                      prev.map((v, i) => (i === index ? { ...v, value: val } : v))
                    )
                  }}
                />
                <input
                  type="number"
                  step="0.01"
                  className="aw-admin-search"
                  style={{ flex: '0 1 100px', minHeight: 38, padding: '6px 10px' }}
                  placeholder="+ Price"
                  value={variant.priceModifier}
                  onChange={(e) => {
                    markDirty()
                    const val = Number(e.target.value) || 0
                    setVariants((prev) =>
                      prev.map((v, i) =>
                        i === index ? { ...v, priceModifier: val } : v
                      )
                    )
                  }}
                />
                <button
                  type="button"
                  className="aw-admin-btn aw-admin-btn-danger aw-admin-btn-sm"
                  onClick={() => {
                    markDirty()
                    setVariants((prev) => prev.filter((_, i) => i !== index))
                  }}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        {/* Collections */}
        {collections.length > 0 ? (
          <div style={{ marginTop: 18 }}>
            <span className="aw-admin-field-label">Collections</span>
            <div className="aw-admin-checks" style={{ marginTop: 8 }}>
              {collections.map((collection) => (
                <label key={collection.id} className="aw-admin-check">
                  <input
                    type="checkbox"
                    checked={collectionIds.includes(collection.id)}
                    onChange={() => toggleCollection(collection.id)}
                  />
                  {collection.name}
                </label>
              ))}
            </div>
          </div>
        ) : null}

        {/* Publishing flags */}
        <div className="aw-admin-checks">
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            Visible on site
          </label>
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={showPrice}
              onChange={(e) => setShowPrice(e.target.checked)}
            />
            Show price
          </label>
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Featured
          </label>
          <label className="aw-admin-check">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
            />
            New arrival
          </label>
        </div>

        {/* Optional SEO & Custom details */}
        <details className="aw-admin-settings-advanced">
          <summary>Advanced — custom details &amp; SEO</summary>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field aw-admin-field-wide">
              SEO title
              <input
                maxLength={70}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Optional search title"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              SEO description
              <textarea
                rows={2}
                maxLength={160}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Optional search description"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Social share image URL
              <input
                type="url"
                value={seoImage}
                onChange={(e) => setSeoImage(e.target.value)}
                placeholder="https://…"
              />
            </label>
          </div>

          <div className="aw-admin-subpanel" style={{ marginTop: 14 }}>
            <div className="aw-admin-subpanel-head">
              <h3>Additional details ({customAttributes.length})</h3>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-ghost aw-admin-btn-sm"
                onClick={() => {
                  markDirty()
                  setCustomAttributes((prev) => [...prev, { name: '', value: '' }])
                }}
              >
                + Add detail
              </button>
            </div>
            {customAttributes.map((attr, index) => (
              <div key={`attr-${index}`} className="aw-admin-subcard">
                <input
                  className="aw-admin-search"
                  style={{ flex: '1 1 130px', minHeight: 38, padding: '6px 10px' }}
                  placeholder="Label (e.g. Stone)"
                  value={attr.name}
                  onChange={(e) => {
                    markDirty()
                    const val = e.target.value
                    setCustomAttributes((prev) =>
                      prev.map((a, i) => (i === index ? { ...a, name: val } : a))
                    )
                  }}
                />
                <input
                  className="aw-admin-search"
                  style={{ flex: '2 1 180px', minHeight: 38, padding: '6px 10px' }}
                  placeholder="Value (e.g. 1.0ct diamond)"
                  value={attr.value}
                  onChange={(e) => {
                    markDirty()
                    const val = e.target.value
                    setCustomAttributes((prev) =>
                      prev.map((a, i) => (i === index ? { ...a, value: val } : a))
                    )
                  }}
                />
                <button
                  type="button"
                  className="aw-admin-btn aw-admin-btn-danger aw-admin-btn-sm"
                  onClick={() => {
                    markDirty()
                    setCustomAttributes((prev) => prev.filter((_, i) => i !== index))
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </details>

        {showDupWarning ? (
          <div className="aw-admin-dup-banner" style={{ marginTop: 18 }} role="alert">
            <div>
              <strong>⚠ A product with this name already exists in this category.</strong>
              <p style={{ margin: '4px 0 0' }}>
                {duplicateMatches.map((m) => m.name).join(', ')} — save anyway if this is a
                separate piece.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-sm"
                onClick={() => {
                  setConfirmedDup(true)
                  submitProduct(true)
                }}
              >
                Save anyway
              </button>
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-ghost aw-admin-btn-sm"
                onClick={() => setConfirmedDup(true)}
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <div className="aw-admin-form-actions">
          <button
            type="submit"
            className="aw-admin-btn"
            disabled={
              pending ||
              uploading ||
              importingDriveIndex !== null ||
              showDupWarning
            }
          >
            {pending ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}
          </button>
          {justSaved ? <p className="aw-admin-saved">✓ Saved</p> : null}
          {error ? <p className="aw-admin-error">{error}</p> : null}
        </div>
      </form>
    </div>
  )
}
