import { AdminDashboard } from '@/components/admin/dashboard/AdminDashboard'
import type {
  AdminBusinessSettingsData,
  AdminCategoryItem,
  AdminCollectionItem,
  AdminMediaAssetItem,
  AdminProductItem,
  AdminWebsiteContentItem,
} from '@/components/admin/dashboard/types'
import {
  getAdminAllProducts,
  getAdminCategories,
  getAdminCollections,
  getAdminMediaAssets,
  getBusinessSettings,
  getWebsiteContent,
} from '@/lib/queries'

interface AdminPageProps {
  searchParams: Promise<{
    tab?: string
  }>
}

function asStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string'
    )
  )
}

const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Awwalshop,\n\nI am interested in ordering:\n\nProduct: {productName}\nPrice: {price}\n{variants}Quantity: {quantity}\nProduct link: {productUrl}\n\nPlease provide more information about availability and delivery.'

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams

  const [
    rawSettings,
    rawContent,
    rawProducts,
    rawCategories,
    rawCollections,
    rawMedia,
  ] = await Promise.all([
    getBusinessSettings(),
    getWebsiteContent(),
    getAdminAllProducts(),
    getAdminCategories(),
    getAdminCollections(),
    getAdminMediaAssets(),
  ])

  const socialLinks = asStringRecord(rawSettings?.socialLinks)
  const openingHours = asStringRecord(rawSettings?.openingHours)

  const settings: AdminBusinessSettingsData = {
    businessName: rawSettings?.businessName ?? 'AWWALSHOP',
    tagline: rawSettings?.tagline ?? 'Elegance in Every Detail.',
    whatsappNumber: rawSettings?.whatsappNumber ?? '+2348000000000',
    whatsappMessage: rawSettings?.whatsappMessage ?? DEFAULT_WHATSAPP_MESSAGE,
    contactPhone: rawSettings?.contactPhone ?? '',
    email: rawSettings?.email ?? '',
    address: rawSettings?.address ?? '',
    currency:
      rawSettings?.currency === 'USD' ||
      rawSettings?.currency === 'GBP' ||
      rawSettings?.currency === 'EUR'
        ? rawSettings.currency
        : 'NGN',
    currencySymbol: rawSettings?.currencySymbol ?? '₦',
    deliveryInfo: rawSettings?.deliveryInfo ?? '',
    processingInfo: rawSettings?.processingInfo ?? '',
    seoTitle: rawSettings?.seoTitle ?? '',
    seoDescription: rawSettings?.seoDescription ?? '',
    socialLinks: {
      instagram: socialLinks.instagram ?? '',
      facebook: socialLinks.facebook ?? '',
      twitter: socialLinks.twitter ?? '',
      tiktok: socialLinks.tiktok ?? '',
      youtube: socialLinks.youtube ?? '',
    },
    openingHours: {
      weekdays: openingHours.weekdays ?? '',
      saturday: openingHours.saturday ?? '',
      sunday: openingHours.sunday ?? '',
    },
  }

  const websiteContent: AdminWebsiteContentItem[] = rawContent.map((item) => ({
    section: item.section,
    key: item.key,
    value: item.value ?? '',
    type: item.type,
  }))

  const products: AdminProductItem[] = rawProducts.map((p) => {
    const attrs = asStringRecord(p.customAttributes)
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription ?? '',
      fullDescription: p.fullDescription ?? '',
      sku: p.sku ?? '',
      categoryId: p.categoryId ?? '',
      categoryName: p.category?.name ?? '',
      regularPrice: Number(p.regularPrice),
      discountPrice: p.discountPrice != null ? Number(p.discountPrice) : null,
      currency: p.currency,
      showPrice: p.showPrice,
      material: p.material ?? '',
      colour: p.colour ?? '',
      size: p.size ?? '',
      weight: p.weight ?? '',
      processingTime: p.processingTime ?? '',
      deliveryInfo: p.deliveryInfo ?? '',
      customAttributes: Object.entries(attrs).map(([name, value]) => ({
        name,
        value,
      })),
      status: p.status,
      availability: p.availability,
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
      seoTitle: p.seoTitle ?? '',
      seoDescription: p.seoDescription ?? '',
      seoImage: p.seoImage ?? '',
      collectionIds: p.collections.map((c) => c.collectionId),
      variants: p.variants.map((v) => ({
        id: v.id,
        name: v.name,
        value: v.value,
        priceModifier: Number(v.priceModifier),
        availability: v.availability,
        sortOrder: v.sortOrder,
      })),
      media: p.media.map((m) => ({
        id: m.id,
        mediaType: m.mediaType,
        sourceType: m.sourceType,
        url: m.url,
        thumbnailUrl: m.thumbnailUrl ?? '',
        altText: m.altText ?? '',
        caption: m.caption ?? '',
        sortOrder: m.sortOrder,
        isPrimary: m.isPrimary,
        publicId: m.publicId ?? '',
      })),
      updatedAt: p.updatedAt.toISOString(),
      createdAt: p.createdAt.toISOString(),
    }
  })

  const categories: AdminCategoryItem[] = rawCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? '',
    imageUrl: c.imageUrl ?? '',
    parentId: c.parentId ?? '',
    parentName: c.parent?.name ?? '',
    sortOrder: c.sortOrder,
    isVisible: c.isVisible,
    productCount: c._count.products,
    childCount: c._count.children,
    createdAt: c.createdAt.toISOString(),
  }))

  const collections: AdminCollectionItem[] = rawCollections.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? '',
    bannerUrl: c.bannerUrl ?? '',
    isVisible: c.isVisible,
    sortOrder: c.sortOrder,
    productCount: c._count.products,
    createdAt: c.createdAt.toISOString(),
  }))

  const mediaAssets: AdminMediaAssetItem[] = rawMedia.map((m) => ({
    id: m.id,
    url: m.url,
    thumbnailUrl: m.thumbnailUrl,
    altText: m.altText,
    caption: m.caption,
    mediaType: m.mediaType,
    sourceType: m.sourceType,
    createdAt: m.createdAt.toISOString(),
    product: m.product,
  }))

  return (
    <AdminDashboard
      initialTab={params.tab}
      settings={settings}
      websiteContent={websiteContent}
      products={products}
      categories={categories}
      collections={collections}
      mediaAssets={mediaAssets}
    />
  )
}
