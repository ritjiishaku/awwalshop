import 'server-only'
import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { del, put } from '@vercel/blob'

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
] as const

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
] as const

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-msvideo': 'avi',
}

function hasValue(value: string | undefined): value is string {
  return Boolean(value) && !/your-|replace|example|<|>/i.test(value as string)
}

function useVercelBlob(): boolean {
  return hasValue(process.env.BLOB_READ_WRITE_TOKEN)
}

function extensionFor(contentType: string): string {
  return EXTENSIONS[contentType] ?? 'bin'
}

function objectPath(folder: string, contentType: string): string {
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '') || 'products'
  return `${cleanFolder}/${randomUUID()}.${extensionFor(contentType)}`
}

/**
 * Media uploads work without Supabase:
 * - If BLOB_READ_WRITE_TOKEN is configured (Vercel Blob), files are stored in Blob.
 * - Otherwise files are stored on the local filesystem under public/uploads.
 *   Local filesystem storage is ideal for local/dev/VPS; on Vercel's read-only
 *   runtime use Vercel Blob instead.
 */
export function isMediaStorageConfigured(): boolean {
  if (useVercelBlob()) return true
  // Local filesystem storage is always available in Node runtimes.
  return true
}

export function mediaStorageMode(): 'vercel-blob' | 'local' {
  return useVercelBlob() ? 'vercel-blob' : 'local'
}

export async function uploadMedia(
  buffer: Buffer,
  options: {
    contentType: string
    folder?: string
    cacheControl?: string
  }
): Promise<{ url: string; publicId: string; thumbnailUrl?: string }> {
  const pathName = objectPath(options.folder ?? 'products', options.contentType)

  if (useVercelBlob()) {
    const blob = await put(pathName, buffer, {
      access: 'public',
      contentType: options.contentType,
      addRandomSuffix: false,
      cacheControlMaxAge: Number(options.cacheControl ?? '31536000'),
    })

    return {
      url: blob.url,
      publicId: blob.url,
      thumbnailUrl: undefined,
    }
  }

  // Local filesystem storage (public/uploads/<pathName>).
  const relative = path.join('uploads', ...pathName.split('/'))
  const absolute = path.join(process.cwd(), 'public', relative)
  await mkdir(path.dirname(absolute), { recursive: true })
  await writeFile(absolute, buffer)

  const url = `/uploads/${pathName}`
  return {
    url,
    publicId: url,
    thumbnailUrl: undefined,
  }
}

export async function deleteMedia(publicId: string): Promise<void> {
  if (!publicId) return

  if (useVercelBlob() || /^https?:\/\//i.test(publicId)) {
    // Vercel Blob URLs are full URLs.
    if (publicId.includes('.public.blob.vercel-storage.com/')) {
      await del(publicId)
    }
    return
  }

  // Local file stored under public/uploads.
  const relative = publicId.replace(/^\/+/, '')
  const absolute = path.join(process.cwd(), 'public', relative)
  try {
    await unlink(absolute)
  } catch (error) {
    // Ignore missing files so deletes are idempotent.
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
}
