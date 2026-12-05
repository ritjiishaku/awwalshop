'use client'

import { useRef, useState } from 'react'

async function downscaleImage(file: File, maxWidth = 1600, quality = 0.84): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const bitmap = await createImageBitmap(file)
    if (bitmap.width <= maxWidth) {
      bitmap.close?.()
      return file
    }
    const scale = maxWidth / bitmap.width
    const w = Math.round(bitmap.width * scale)
    const h = Math.round(bitmap.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      bitmap.close?.()
      return file
    }
    ctx.drawImage(bitmap, 0, 0, w, h)
    bitmap.close?.()
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    )
    if (!blob) return file
    const base = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([blob], `${base}.jpg`, { type: 'image/jpeg' })
  } catch {
    return file
  }
}

interface ImageFieldProps {
  label?: string
  value: string
  onChange: (nextUrl: string) => void
  hint?: string
  placeholder?: string
  wide?: boolean
}

export function ImageField({
  label = 'Image',
  value,
  onChange,
  hint,
  placeholder = '…or paste an image link (https://…)',
  wide = true,
}: ImageFieldProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setBusy(true)
    setError('')
    try {
      const prepared = await downscaleImage(file)
      const formData = new FormData()
      formData.append('file', prepared)

      const response = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      })
      const payload = (await response.json()) as { url?: string; error?: string }

      if (!response.ok || !payload.url) {
        setError(payload.error || 'Upload failed. Please try again.')
      } else {
        onChange(payload.url)
      }
    } catch {
      setError('Upload failed. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`aw-admin-field${wide ? ' aw-admin-field-wide' : ''}`}>
      <span className="aw-admin-field-label">{label}</span>

      <div className="aw-admin-image-field">
        <div className="aw-admin-image-preview">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" loading="lazy" />
          ) : (
            <span className="aw-admin-image-empty">No image</span>
          )}
        </div>

        <div className="aw-admin-image-controls">
          <div className="aw-admin-image-buttons">
            <button
              type="button"
              className="aw-admin-btn"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
            </button>
            {value ? (
              <button
                type="button"
                className="aw-admin-btn aw-admin-btn-ghost"
                onClick={() => onChange('')}
                disabled={busy}
              >
                Remove
              </button>
            ) : null}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleFile}
            hidden
          />

          <input
            type="url"
            className="aw-admin-search aw-admin-image-url"
            value={value}
            onChange={(event) => {
              setError('')
              onChange(event.target.value)
            }}
            placeholder={placeholder}
            aria-label={`${label} URL`}
          />
        </div>
      </div>

      {error ? <p className="aw-admin-error" style={{ marginTop: 6 }}>{error}</p> : null}
      {hint ? <span className="aw-admin-field-hint">{hint}</span> : null}
    </div>
  )
}
