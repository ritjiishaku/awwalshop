export interface AdminProductMediaItem {
  id?: string
  mediaType: 'IMAGE' | 'VIDEO'
  sourceType: 'UPLOAD' | 'EXTERNAL_URL' | 'YOUTUBE' | 'VIMEO'
  url: string
  thumbnailUrl: string
  altText: string
  caption: string
  sortOrder: number
  isPrimary: boolean
  publicId: string
}

export interface AdminProductVariantItem {
  id?: string
  name: string
  value: string
  priceModifier: number
  availability:
    | 'AVAILABLE'
    | 'OUT_OF_STOCK'
    | 'MADE_TO_ORDER'
    | 'COMING_SOON'
    | 'DISCONTINUED'
  sortOrder: number
}

export interface AdminProductItem {
  id: string
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  sku: string
  categoryId: string
  categoryName: string
  regularPrice: number
  discountPrice: number | null
  currency: string
  showPrice: boolean
  material: string
  colour: string
  size: string
  weight: string
  processingTime: string
  deliveryInfo: string
  customAttributes: { name: string; value: string }[]
  status: 'DRAFT' | 'PUBLISHED'
  availability:
    | 'AVAILABLE'
    | 'OUT_OF_STOCK'
    | 'MADE_TO_ORDER'
    | 'COMING_SOON'
    | 'DISCONTINUED'
  isFeatured: boolean
  isNewArrival: boolean
  seoTitle: string
  seoDescription: string
  seoImage: string
  collectionIds: string[]
  variants: AdminProductVariantItem[]
  media: AdminProductMediaItem[]
  updatedAt: string
  createdAt: string
}

export interface AdminCategoryItem {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  parentId: string
  parentName: string
  sortOrder: number
  isVisible: boolean
  productCount: number
  childCount: number
  createdAt: string
}

export interface AdminCollectionItem {
  id: string
  name: string
  slug: string
  description: string
  bannerUrl: string
  isVisible: boolean
  sortOrder: number
  productCount: number
  createdAt: string
}

export interface AdminTestimonialItem {
  id: string
  customerName: string
  testimonialText: string
  imageUrl: string
  rating: number
  isPublished: boolean
  sortOrder: number
  createdAt: string
}

export interface AdminFaqItem {
  id: string
  question: string
  answer: string
  isPublished: boolean
  sortOrder: number
  createdAt: string
}

export interface AdminMediaAssetItem {
  id: string
  url: string
  thumbnailUrl: string | null
  altText: string | null
  caption: string | null
  mediaType: 'IMAGE' | 'VIDEO'
  sourceType: string
  createdAt: string
  product: { id: string; name: string; slug: string } | null
}

export interface AdminWebsiteContentItem {
  section: string
  key: string
  value: string
  type: string
}

export interface AdminBusinessSettingsData {
  businessName: string
  tagline: string
  whatsappNumber: string
  whatsappMessage: string
  contactPhone: string
  email: string
  address: string
  currency: 'NGN' | 'USD' | 'GBP' | 'EUR'
  currencySymbol: string
  deliveryInfo: string
  processingInfo: string
  seoTitle: string
  seoDescription: string
  socialLinks: {
    instagram: string
    facebook: string
    twitter: string
    tiktok: string
    youtube: string
  }
  openingHours: {
    weekdays: string
    saturday: string
    sunday: string
  }
}
