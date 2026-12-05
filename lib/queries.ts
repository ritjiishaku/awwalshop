import 'server-only'
import { Prisma } from '@prisma/client'
import { prisma, withDbFallback } from '@/lib/db'

export const ADMIN_PAGE_SIZE = 20

// =============================================================================
// DASHBOARD
// =============================================================================

export async function getDashboardData() {
  return withDbFallback(
    async () => {
      const [
        totalProducts,
        publishedProducts,
        draftProducts,
        totalCategories,
        visibleCategories,
        totalCollections,
        recentProducts,
        recentActivity,
        featuredProducts,
      ] = await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { status: 'PUBLISHED' } }),
        prisma.product.count({ where: { status: 'DRAFT' } }),
        prisma.category.count(),
        prisma.category.count({
          where: {
            isVisible: true,
            OR: [
              { parentId: null },
              { parent: { isVisible: true, parentId: null } },
            ],
          },
        }),
        prisma.collection.count(),
        prisma.product.findMany({
          take: 5,
          orderBy: { updatedAt: 'desc' },
          include: {
            category: { select: { name: true } },
            media: { where: { isPrimary: true }, take: 1 },
          },
        }),
        prisma.adminActivity.findMany({
          take: 8,
          orderBy: { createdAt: 'desc' },
          include: { admin: { select: { name: true } } },
        }),
        prisma.product.count({ where: { isFeatured: true, status: 'PUBLISHED' } }),
      ])

      return {
        stats: {
          totalProducts,
          publishedProducts,
          draftProducts,
          totalCategories,
          visibleCategories,
          totalCollections,
          featuredProducts,
        },
        recentProducts,
        recentActivity,
      }
    },
    {
      stats: {
        totalProducts: 0,
        publishedProducts: 0,
        draftProducts: 0,
        totalCategories: 0,
        visibleCategories: 0,
        totalCollections: 0,
        featuredProducts: 0,
      },
      recentProducts: [],
      recentActivity: [],
    },
    'getDashboardData'
  )
}

// =============================================================================
// PRODUCTS
// =============================================================================

interface ProductListParams {
  q?: string
  status?: string
  categoryId?: string
  page?: number
}

export async function getAdminProducts({
  q,
  status,
  categoryId,
  page = 1,
}: ProductListParams) {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1

  return withDbFallback(
    async () => {
      const where: Prisma.ProductWhereInput = {}

      if (q) {
        where.OR = [
          { name: { contains: q, mode: 'insensitive' } },
          { sku: { contains: q, mode: 'insensitive' } },
          { shortDescription: { contains: q, mode: 'insensitive' } },
        ]
      }

      if (status === 'PUBLISHED' || status === 'DRAFT') {
        where.status = status
      }

      if (categoryId) {
        // Include products in the selected category and its direct children.
        const children = await prisma.category.findMany({
          where: { parentId: categoryId },
          select: { id: true },
        })
        where.categoryId = { in: [categoryId, ...children.map((child) => child.id)] }
      }

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          orderBy: { updatedAt: 'desc' },
          skip: (safePage - 1) * ADMIN_PAGE_SIZE,
          take: ADMIN_PAGE_SIZE,
          include: {
            category: { select: { name: true } },
            media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
          },
        }),
        prisma.product.count({ where }),
      ])

      return {
        products,
        total,
        page: safePage,
        pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
      }
    },
    {
      products: [],
      total: 0,
      page: safePage,
      pageCount: 1,
    },
    'getAdminProducts'
  )
}

export async function getAdminProduct(id: string) {
  return withDbFallback(
    () =>
      prisma.product.findUnique({
        where: { id },
        include: {
          media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
          variants: { orderBy: { sortOrder: 'asc' } },
          collections: { orderBy: { sortOrder: 'asc' } },
        },
      }),
    null,
    'getAdminProduct'
  )
}

export async function getProductFormOptions() {
  return withDbFallback(
    async () => {
      const [categories, collections] = await Promise.all([
        prisma.category.findMany({
          orderBy: [{ parentId: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
          select: { id: true, name: true, slug: true, parentId: true },
        }),
        prisma.collection.findMany({
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          select: { id: true, name: true, slug: true },
        }),
      ])

      return { categories, collections }
    },
    { categories: [], collections: [] },
    'getProductFormOptions'
  )
}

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

export async function getAdminCategory(id: string) {
  return withDbFallback(
    () =>
      prisma.category.findUnique({
        where: { id },
        include: { _count: { select: { products: true, children: true } } },
      }),
    null,
    'getAdminCategory'
  )
}

export async function getCategoryParentOptions(excludeId?: string) {
  return withDbFallback(
    () =>
      prisma.category.findMany({
        where: excludeId ? { id: { not: excludeId } } : undefined,
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, parentId: true },
      }),
    [],
    'getCategoryParentOptions'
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

export async function getAdminCollection(id: string) {
  return withDbFallback(
    () =>
      prisma.collection.findUnique({
        where: { id },
        include: { _count: { select: { products: true } } },
      }),
    null,
    'getAdminCollection'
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
// SETTINGS & CONTENT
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

export async function getAdminTestimonials() {
  return withDbFallback(
    () =>
      prisma.testimonial.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    [],
    'getAdminTestimonials'
  )
}

export async function getAdminFaqs() {
  return withDbFallback(
    () =>
      prisma.faq.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    [],
    'getAdminFaqs'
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
