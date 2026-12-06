import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import {
  ALLOWED_IMAGE_TYPES,
  isMediaStorageConfigured,
  MAX_IMAGE_SIZE,
  mediaStorageMode,
  uploadMedia,
} from '@/lib/media-storage'
import { getGoogleDriveFileId } from '@/lib/utils'

export const maxDuration = 60

const allowedImageTypes: readonly string[] = ALLOWED_IMAGE_TYPES
const redirectHosts = new Set([
  'drive.google.com',
  'drive.usercontent.google.com',
  'lh3.googleusercontent.com',
])
const redirectStatuses = new Set([301, 302, 303, 307, 308])
const maxRedirects = 4

class DriveImportError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

async function fetchDriveFile(fileId: string): Promise<Response> {
  const url = new URL('https://drive.google.com/uc')
  url.searchParams.set('export', 'view')
  url.searchParams.set('id', fileId)
  let currentUrl = url
  const signal = AbortSignal.timeout(25_000)

  for (let redirectCount = 0; ; redirectCount += 1) {
    const response = await fetch(currentUrl, {
      redirect: 'manual',
      signal,
    })

    if (!redirectStatuses.has(response.status)) return response

    const location = response.headers.get('location')
    await response.body?.cancel()

    if (!location || redirectCount >= maxRedirects) {
      throw new DriveImportError('Google Drive did not return the image file.', 502)
    }

    const nextUrl = new URL(location, currentUrl)
    if (nextUrl.protocol !== 'https:' || !redirectHosts.has(nextUrl.hostname)) {
      throw new DriveImportError('Google Drive redirected to an unsupported address.', 502)
    }

    currentUrl = nextUrl
  }
}

async function readImage(response: Response): Promise<Buffer> {
  if (!response.body) {
    throw new DriveImportError('Google Drive returned an empty image.', 502)
  }

  const contentLength = response.headers.get('content-length')
  if (contentLength && Number(contentLength) > MAX_IMAGE_SIZE) {
    await response.body.cancel()
    throw new DriveImportError('The image exceeds the 10 MB import limit.', 413)
  }

  const reader = response.body.getReader()
  const chunks: Buffer[] = []
  let size = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      size += value.byteLength
      if (size > MAX_IMAGE_SIZE) {
        await reader.cancel()
        throw new DriveImportError('The image exceeds the 10 MB import limit.', 413)
      }

      chunks.push(Buffer.from(value))
    }
  } finally {
    reader.releaseLock()
  }

  if (size === 0) {
    throw new DriveImportError('Google Drive returned an empty image.', 502)
  }

  return Buffer.concat(chunks, size)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'You must be signed in to import media.' },
      { status: 401 }
    )
  }

  if (!isMediaStorageConfigured()) {
    return NextResponse.json(
      { error: 'Configure BLOB_READ_WRITE_TOKEN before importing Drive images on Vercel.' },
      { status: 503 }
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'Provide a Google Drive file URL.' }, { status: 400 })
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('url' in payload) ||
    typeof payload.url !== 'string'
  ) {
    return NextResponse.json({ error: 'Provide a Google Drive file URL.' }, { status: 400 })
  }

  const fileId = getGoogleDriveFileId(payload.url)
  if (!fileId) {
    return NextResponse.json(
      { error: 'Paste a Google Drive file link, not a folder or another URL.' },
      { status: 400 }
    )
  }

  let response: Response
  try {
    response = await fetchDriveFile(fileId)
  } catch (error) {
    if (error instanceof DriveImportError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[drive-media-import-fetch]', error)
    return NextResponse.json(
      {
        error:
          'Could not fetch the Drive image. Make sure it is shared with anyone who has the link.',
      },
      { status: 502 }
    )
  }

  if (!response.ok) {
    await response.body?.cancel()
    return NextResponse.json(
      {
        error:
          'Google Drive could not access this file. Set sharing to Anyone with the link and try again.',
      },
      { status: 422 }
    )
  }

  const contentType = response.headers
    .get('content-type')
    ?.split(';', 1)[0]
    .trim()
    .toLowerCase()

  if (!contentType || !allowedImageTypes.includes(contentType)) {
    await response.body?.cancel()
    return NextResponse.json(
      {
        error:
          'Google Drive did not return an image. Check that the link points to a publicly shared image file.',
      },
      { status: 415 }
    )
  }

  try {
    const buffer = await readImage(response)
    const result = await uploadMedia(buffer, {
      folder: 'products',
      contentType,
    })

    return NextResponse.json({
      url: result.url,
      publicId: result.publicId,
      thumbnailUrl: result.thumbnailUrl ?? null,
      mediaType: 'IMAGE',
      sourceType: 'UPLOAD',
      storage: mediaStorageMode(),
    })
  } catch (error) {
    if (error instanceof DriveImportError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[drive-media-import-store]', error)
    return NextResponse.json(
      { error: 'The Drive image could not be saved to media storage.' },
      { status: 500 }
    )
  }
}
