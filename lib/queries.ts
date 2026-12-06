import 'server-only'
import { prisma, withDbFallback } from '@/lib/db'

// =============================================================================
// CATEGORIES
// =============================================================================

export async function getAdminCategories() {
  return withDbFallback(
    () =>
      prisma.category.findMany({
        orderBy: [{ parentId: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
        include: {
          parent: { select: { id: true, name: true } },
          _count: { select: { products: true, children: true } },
        },
      }),
    [],
    'getAdminCategories'
  )
}

// =============================================================================
// COLLECTIONS
// =============================================================================

export async function getAdminCollections() {
  return withDbFallback(
    () =>
      prisma.collection.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { products: true } } },
      }),
    [],
    'getAdminCollections'
  )
}

// =============================================================================
// MEDIA LIBRARY
// =============================================================================

export async function getAdminMediaAssets() {
  return withDbFallback(
    () =>
      prisma.productMedia.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, slug: true } },
        },
      }),
    [],
    'getAdminMediaAssets'
  )
}

// =============================================================================
// PRODUCTS, SETTINGS & CONTENT
// =============================================================================

export async function getBusinessSettings() {
  return withDbFallback(
    () => prisma.businessSettings.findFirst(),
    null,
    'getBusinessSettings'
  )
}

export async function getAdminAllProducts() {
  return withDbFallback(
    () =>
      prisma.product.findMany({
        orderBy: { updatedAt: 'desc' },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
          variants: { orderBy: { sortOrder: 'asc' } },
          collections: { orderBy: { sortOrder: 'asc' } },
        },
      }),
    [],
    'getAdminAllProducts'
  )
}

export async function getWebsiteContent() {
  return withDbFallback(
    () =>
      prisma.websiteContent.findMany({
        orderBy: [{ section: 'asc' }, { key: 'asc' }],
      }),
    [],
    'getWebsiteContent'
  )
}
