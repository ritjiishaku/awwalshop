'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  Compass,
  Eye,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Lightbulb,
  MessageCircle,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { searchAdminGuides } from '@/lib/admin-guides'
import type { AdminGuide, AdminGuideIcon } from '@/lib/admin-guides'

const guideIcons: Record<AdminGuideIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  navigation: Compass,
  products: Package,
  categories: Layers,
  collections: Sparkles,
  publishing: Eye,
  media: ImageIcon,
  content: LayoutTemplate,
  settings: Settings,
  seo: Search,
  whatsapp: MessageCircle,
  storefront: Store,
  security: ShieldCheck,
  quality: BadgeCheck,
  help: BookOpen,
}

interface HelpCentreProps {
  guides: AdminGuide[]
  selectedSlug: string
  /**
   * Keep the selected article in the address bar. The standalone help page
   * uses this; the dashboard Guide tab keeps the reader on the dashboard.
   */
  syncToUrl?: boolean
}

export default function HelpCentre({
  guides,
  selectedSlug,
  syncToUrl = true,
}: HelpCentreProps) {
  const router = useRouter()
  const layoutRef = useRef<HTMLDivElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const [query, setQuery] = useState('')
  const [internalSlug, setInternalSlug] = useState(selectedSlug)
  const [pickerOpen, setPickerOpen] = useState(false)

  // On the standalone page the URL is the source of truth (deep links and
  // back/forward). Inside the dashboard tab the component keeps its own state.
  const activeSlug = syncToUrl ? selectedSlug : internalSlug

  const filteredGuides = useMemo(
    () => searchAdminGuides(guides, query),
    [guides, query]
  )

  const activeGuide = guides.find((guide) => guide.slug === activeSlug) ?? guides[0]

  function selectGuide(slug: string) {
    setInternalSlug(slug)
    setPickerOpen(false)
    if (syncToUrl) {
      router.push(`/admin/help?guide=${encodeURIComponent(slug)}`)
    }
  }

  // The mobile guide picker sticks directly beneath the admin header and the
  // sticky section bar (title + Sections menu). Measure both so the dropdown
  // never covers the navigation and its offset stays correct across breakpoints.
  useEffect(() => {
    const layout = layoutRef.current
    if (!layout) return undefined

    const shell = layout.closest('.aw-admin-shell')
    const header = shell?.querySelector<HTMLElement>('.aw-admin-header') ?? null
    const section = layout.closest('.aw-admin-section')
    const stickyBar = section?.querySelector<HTMLElement>('.aw-admin-sticky') ?? null

    const updateOffset = () => {
      const headerHeight = header?.getBoundingClientRect().height ?? 0
      const barHeight = stickyBar?.getBoundingClientRect().height ?? 0
      layout.style.setProperty(
        '--aw-help-sticky-top',
        `${Math.round(headerHeight + barHeight + 8)}px`
      )
    }

    updateOffset()
    window.addEventListener('resize', updateOffset)

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateOffset)
    if (observer) {
      if (header) observer.observe(header)
      if (stickyBar) observer.observe(stickyBar)
    }

    return () => {
      window.removeEventListener('resize', updateOffset)
      observer?.disconnect()
    }
  }, [])

  // Close the mobile picker on Escape or when tapping outside it.
  useEffect(() => {
    if (!pickerOpen) return undefined
    const onPointerDown = (event: PointerEvent) => {
      if (!sidebarRef.current?.contains(event.target as Node)) {
        setPickerOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPickerOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [pickerOpen])

  const ActiveIcon = guideIcons[activeGuide.icon]

  return (
    <div className="aw-help-layout" ref={layoutRef}>
      <aside
        ref={sidebarRef}
        className={`aw-help-sidebar surface${pickerOpen ? ' aw-help-sidebar-open' : ''}`}
        aria-label="Help topics"
      >
        <button
          type="button"
          className="aw-help-picker-toggle"
          aria-expanded={pickerOpen}
          aria-controls="aw-help-picker-body"
          onClick={() => setPickerOpen((open) => !open)}
        >
          <span className="aw-help-picker-icon" aria-hidden="true">
            <BookOpen size={16} strokeWidth={1.8} />
          </span>
          <span className="aw-help-picker-copy">
            <span className="aw-help-picker-label">{guides.length} guides</span>
            <span className="aw-help-picker-current">{activeGuide.title}</span>
          </span>
          <ChevronDown
            size={17}
            strokeWidth={1.8}
            aria-hidden="true"
            className="aw-help-picker-chevron"
          />
        </button>

        <div id="aw-help-picker-body" className="aw-help-sidebar-body">
          <div className="aw-help-search-wrap">
            <Search size={15} aria-hidden="true" className="aw-help-search-icon" />
            <label htmlFor="aw-help-search" className="sr-only">
              Search help guides
            </label>
            <input
              id="aw-help-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search help guides…"
              className="aw-help-search"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="aw-help-search-clear"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <p className="aw-help-list-label" aria-live="polite">
            {filteredGuides.length}{' '}
            {filteredGuides.length === 1 ? 'guide' : 'guides'}
            {query ? ' found' : ''}
          </p>

          {filteredGuides.length === 0 ? (
            <div className="aw-help-empty">
              <BookOpen size={20} />
              <p>No guides match “{query}”.</p>
              <button type="button" onClick={() => setQuery('')}>
                Show all guides
              </button>
            </div>
          ) : (
            <nav className="aw-help-list" aria-label="Guides">
              {filteredGuides.map((guide) => {
                const Icon = guideIcons[guide.icon]
                const isActive = guide.slug === activeGuide.slug
                return (
                  <button
                    key={guide.slug}
                    type="button"
                    onClick={() => selectGuide(guide.slug)}
                    aria-current={isActive ? 'page' : undefined}
                    className="aw-help-list-item"
                  >
                    <span className="aw-help-list-icon">
                      <Icon size={15} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="aw-help-list-title">{guide.title}</span>
                      <span className="aw-help-list-summary">{guide.summary}</span>
                    </span>
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </aside>

      <article className="aw-help-article surface" aria-live="polite">
        <header className="aw-help-article-head">
          <div className="flex items-center gap-2">
            <span className="aw-help-article-icon">
              <ActiveIcon size={17} strokeWidth={1.8} />
            </span>
            <span className="aw-help-category">{activeGuide.category}</span>
          </div>
          <h2 className="aw-help-article-title">{activeGuide.title}</h2>
          <p className="aw-help-article-summary">{activeGuide.summary}</p>
        </header>

        <p className="aw-help-intro">{activeGuide.intro}</p>

        <ol className="aw-help-steps">
          {activeGuide.steps.map((step, index) => (
            <li key={step.title} className="aw-help-step">
              <span className="aw-help-step-number" aria-hidden="true">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="aw-help-step-title">{step.title}</h3>
                {step.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="aw-help-step-text">
                    {paragraph}
                  </p>
                ))}
                {step.href && (
                  <Link
                    href={step.href}
                    target={step.external ? '_blank' : undefined}
                    rel={step.external ? 'noopener noreferrer' : undefined}
                    className="aw-help-go"
                  >
                    {step.hrefLabel || 'Go to page'}
                    <ArrowUpRight size={13} />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>

        {activeGuide.tips && activeGuide.tips.length > 0 && (
          <aside className="aw-help-tips">
            <div className="flex items-center gap-2">
              <Lightbulb size={15} />
              <h3>Good to know</h3>
            </div>
            <ul>
              {activeGuide.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </aside>
        )}

        {activeGuide.related && activeGuide.related.length > 0 && (
          <footer className="aw-help-related">
            <p className="aw-help-related-label">Related guides</p>
            <div className="aw-help-related-links">
              {activeGuide.related.map((slug) => {
                const related = guides.find((guide) => guide.slug === slug)
                if (!related) return null
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => selectGuide(slug)}
                    className="aw-help-related-link"
                  >
                    {related.title}
                    <ArrowUpRight size={12} />
                  </button>
                )
              })}
            </div>
          </footer>
        )}
      </article>
    </div>
  )
}
