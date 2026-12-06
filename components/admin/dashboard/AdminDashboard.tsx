'use client'

import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Image as ImageIcon,
  Layers,
  Package,
  Settings,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import HelpCentre from '@/components/admin/HelpCentre'
import { adminGuides, defaultAdminGuideSlug } from '@/lib/admin-guides'
import { SettingsTab } from './SettingsTab'
import { ProductsTab } from './ProductsTab'
import { CategoriesTab } from './CategoriesTab'
import { CollectionsTab } from './CollectionsTab'
import { MediaTab } from './MediaTab'
import type {
  AdminBusinessSettingsData,
  AdminCategoryItem,
  AdminCollectionItem,
  AdminMediaAssetItem,
  AdminProductItem,
  AdminWebsiteContentItem,
} from './types'

export type AdminTabKey =
  | 'settings'
  | 'products'
  | 'categories'
  | 'collections'
  | 'media'
  | 'guide'

interface AdminTab {
  key: AdminTabKey
  label: string
  description: string
  icon: LucideIcon
}

const TABS: AdminTab[] = [
  {
    key: 'settings',
    label: 'Settings',
    description: 'Brand details, WhatsApp ordering, homepage content, and SEO.',
    icon: Settings,
  },
  {
    key: 'products',
    label: 'Products',
    description: 'Add, edit, and publish items in your catalogue.',
    icon: Package,
  },
  {
    key: 'categories',
    label: 'Categories',
    description: 'Organise products into shoppable groups.',
    icon: Layers,
  },
  {
    key: 'collections',
    label: 'Collections',
    description: 'Curate seasonal edits and featured sets.',
    icon: Sparkles,
  },
  {
    key: 'media',
    label: 'Media',
    description: 'Every image and video attached to your products.',
    icon: ImageIcon,
  },
  {
    key: 'guide',
    label: 'Guide',
    description: 'Searchable, step-by-step instructions for every admin task.',
    icon: BookOpen,
  },
]

interface AdminDashboardProps {
  initialTab?: string
  settings: AdminBusinessSettingsData
  websiteContent: AdminWebsiteContentItem[]
  products: AdminProductItem[]
  categories: AdminCategoryItem[]
  collections: AdminCollectionItem[]
  mediaAssets: AdminMediaAssetItem[]
}

function resolveTab(raw?: string): AdminTabKey {
  if (!raw) return 'settings'
  const match = TABS.find((tab) => tab.key === raw)
  return match ? match.key : 'settings'
}

export function AdminDashboard({
  initialTab,
  settings,
  websiteContent,
  products,
  categories,
  collections,
  mediaAssets,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTabKey>(() => resolveTab(initialTab))
  const [navOpen, setNavOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)

  const [queries, setQueries] = useState<Partial<Record<AdminTabKey, string>>>({})
  const [sorts, setSorts] = useState<Partial<Record<AdminTabKey, string>>>({})
  const [visModes, setVisModes] = useState<Partial<Record<AdminTabKey, string>>>({})

  const query = queries[tab] || ''
  const setQuery = (value: string) =>
    setQueries((prev) => ({ ...prev, [tab]: value }))
  const sort = sorts[tab] || (tab === 'products' ? 'newest' : 'order')
  const setSort = (value: string) =>
    setSorts((prev) => ({ ...prev, [tab]: value }))
  const vis = visModes[tab] || 'all'
  const setVis = (value: string) =>
    setVisModes((prev) => ({ ...prev, [tab]: value }))

  // Sync tab changes to URL query string so reloads stay on the same tab.
  const selectTab = (next: AdminTabKey) => {
    setTab(next)
    setNavOpen(false)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (next === 'settings') url.searchParams.delete('tab')
      else url.searchParams.set('tab', next)
      window.history.replaceState(null, '', url.toString())
    }
  }

  useEffect(() => {
    if (!navOpen) return undefined
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setNavOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [navOpen])

  const tabCounts: Record<AdminTabKey, number> = {
    settings: websiteContent.length + 10,
    products: products.length,
    categories: categories.length,
    collections: collections.length,
    media: mediaAssets.length,
    guide: adminGuides.length,
  }

  const activeTab = TABS.find((item) => item.key === tab) ?? TABS[0]

  return (
    <section className="aw-admin-section">
      <div className="aw-admin-sticky" ref={navRef}>
        <div className="aw-admin-topbar">
          <h2 className="aw-admin-topbar-title">{activeTab.label}</h2>

          <button
            type="button"
            className="aw-admin-nav-toggle"
            aria-expanded={navOpen}
            aria-controls="aw-admin-sections-menu"
            onClick={() => setNavOpen((value) => !value)}
          >
            <span className="aw-admin-nav-burger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="aw-admin-nav-toggle-label">Sections</span>
            <span className="aw-admin-nav-chevron" aria-hidden="true">
              ▾
            </span>
          </button>
        </div>

        <div
          id="aw-admin-sections-menu"
          className={`aw-admin-nav-menu${navOpen ? ' aw-admin-nav-menu-open' : ''}`}
        >
          <div className="aw-admin-tabs" role="tablist" aria-label="Admin sections">
            {TABS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  className="aw-admin-tab"
                  onClick={() => selectTab(item.key)}
                >
                  <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.key === 'settings' ? null : (
                    <span className="aw-admin-tab-count" aria-hidden="true">
                      {tabCounts[item.key]}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {tab === 'settings' ? (
        <SettingsTab settings={settings} websiteContent={websiteContent} />
      ) : null}

      {tab === 'products' ? (
        <ProductsTab
          products={products}
          categories={categories}
          collections={collections}
          defaultCurrency={settings.currency}
          currencySymbol={settings.currencySymbol}
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          vis={vis}
          onVisChange={setVis}
        />
      ) : null}

      {tab === 'categories' ? (
        <CategoriesTab
          categories={categories}
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          vis={vis}
          onVisChange={setVis}
        />
      ) : null}

      {tab === 'collections' ? (
        <CollectionsTab
          collections={collections}
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          vis={vis}
          onVisChange={setVis}
        />
      ) : null}

      {tab === 'media' ? (
        <MediaTab
          assets={mediaAssets}
          query={query}
          onQueryChange={setQuery}
        />
      ) : null}

      {tab === 'guide' ? (
        <HelpCentre
          guides={adminGuides}
          selectedSlug={defaultAdminGuideSlug}
          syncToUrl={false}
        />
      ) : null}
    </section>
  )
}
