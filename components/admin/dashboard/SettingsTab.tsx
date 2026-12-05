'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { saveAdminSettingsAndContent } from '@/lib/actions/content'
import { ImageField } from './ImageField'
import type { AdminBusinessSettingsData, AdminWebsiteContentItem } from './types'

interface SettingsTabProps {
  settings: AdminBusinessSettingsData
  websiteContent: AdminWebsiteContentItem[]
}

const CURRENCIES: Array<{ code: AdminBusinessSettingsData['currency']; label: string }> = [
  { code: 'NGN', label: 'NGN — Nigerian Naira' },
  { code: 'USD', label: 'USD — US Dollar' },
  { code: 'GBP', label: 'GBP — British Pound' },
  { code: 'EUR', label: 'EUR — Euro' },
]

function contentMapFrom(items: AdminWebsiteContentItem[]) {
  const map: Record<string, string> = {}
  for (const item of items) {
    map[`${item.section}.${item.key}`] = item.value
  }
  return map
}

export function SettingsTab({ settings, websiteContent }: SettingsTabProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState<AdminBusinessSettingsData>(settings)
  const [content, setContent] = useState<Record<string, string>>(() =>
    contentMapFrom(websiteContent)
  )

  const setField = <K extends keyof AdminBusinessSettingsData>(
    key: K,
    value: AdminBusinessSettingsData[K]
  ) => {
    setSaved(false)
    setError('')
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const setSocial = (key: keyof AdminBusinessSettingsData['socialLinks'], value: string) => {
    setSaved(false)
    setError('')
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [key]: value },
    }))
  }

  const setHours = (key: keyof AdminBusinessSettingsData['openingHours'], value: string) => {
    setSaved(false)
    setError('')
    setForm((prev) => ({
      ...prev,
      openingHours: { ...prev.openingHours, [key]: value },
    }))
  }

  const setContentValue = (section: string, key: string, value: string) => {
    setSaved(false)
    setError('')
    setContent((prev) => ({ ...prev, [`${section}.${key}`]: value }))
  }

  const getContent = (section: string, key: string) => content[`${section}.${key}`] ?? ''

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaved(false)
    setError('')

    const contentItems = [
      { section: 'hero', key: 'eyebrow', value: getContent('hero', 'eyebrow'), type: 'text' },
      { section: 'hero', key: 'headline', value: getContent('hero', 'headline'), type: 'text' },
      {
        section: 'hero',
        key: 'description',
        value: getContent('hero', 'description'),
        type: 'textarea',
      },
      {
        section: 'hero',
        key: 'primaryCtaText',
        value: getContent('hero', 'primaryCtaText'),
        type: 'text',
      },
      {
        section: 'hero',
        key: 'primaryCtaUrl',
        value: getContent('hero', 'primaryCtaUrl'),
        type: 'text',
      },
      {
        section: 'hero',
        key: 'secondaryCtaText',
        value: getContent('hero', 'secondaryCtaText'),
        type: 'text',
      },
      {
        section: 'hero',
        key: 'secondaryCtaUrl',
        value: getContent('hero', 'secondaryCtaUrl'),
        type: 'text',
      },
      { section: 'hero', key: 'imageUrl', value: getContent('hero', 'imageUrl'), type: 'image' },
      {
        section: 'brand-story',
        key: 'heading',
        value: getContent('brand-story', 'heading'),
        type: 'text',
      },
      {
        section: 'brand-story',
        key: 'body',
        value: getContent('brand-story', 'body'),
        type: 'textarea',
      },
      {
        section: 'brand-story',
        key: 'imageUrl',
        value: getContent('brand-story', 'imageUrl'),
        type: 'image',
      },
    ]

    startTransition(async () => {
      const result = await saveAdminSettingsAndContent({
        settings: form,
        content: contentItems,
      })

      if (!result.success) {
        setError(result.error || 'Could not save settings.')
        return
      }

      setSaved(true)
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="aw-admin-settings-form">
      <div className="aw-admin-toolbar" style={{ marginBottom: 14 }}>
        <div>
          <h3>Edit site content</h3>
          <p className="aw-admin-intro" style={{ marginBottom: 0 }}>
            Update your brand details, WhatsApp ordering template, homepage copy, and SEO settings.
          </p>
        </div>
      </div>

      <div className="aw-admin-settings-groups">
        <fieldset className="aw-admin-settings-group">
          <legend>Brand &amp; identity</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field">
              Business name *
              <input
                required
                value={form.businessName}
                onChange={(e) => setField('businessName', e.target.value)}
                placeholder="AWWALSHOP"
              />
            </label>
            <label className="aw-admin-field">
              Tagline
              <input
                value={form.tagline}
                onChange={(e) => setField('tagline', e.target.value)}
                placeholder="Elegance in Every Detail."
              />
            </label>
            <label className="aw-admin-field">
              Email address
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="concierge@awwalshop.com"
              />
            </label>
            <label className="aw-admin-field">
              Contact phone
              <input
                value={form.contactPhone}
                onChange={(e) => setField('contactPhone', e.target.value)}
                placeholder="+234 800 000 0000"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Showroom address
              <input
                value={form.address}
                onChange={(e) => setField('address', e.target.value)}
                placeholder="Victoria Island, Lagos, Nigeria"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="aw-admin-settings-group">
          <legend>WhatsApp ordering &amp; currency</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field">
              WhatsApp number *
              <input
                required
                value={form.whatsappNumber}
                onChange={(e) => setField('whatsappNumber', e.target.value)}
                placeholder="+2348000000000"
              />
              <span className="aw-admin-field-hint">Include country code (e.g. +234…).</span>
            </label>
            <label className="aw-admin-field">
              Currency code
              <select
                value={form.currency}
                onChange={(e) =>
                  setField('currency', e.target.value as AdminBusinessSettingsData['currency'])
                }
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="aw-admin-field">
              Currency symbol *
              <input
                required
                value={form.currencySymbol}
                onChange={(e) => setField('currencySymbol', e.target.value)}
                placeholder="₦"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Default inquiry message *
              <textarea
                rows={4}
                required
                value={form.whatsappMessage}
                onChange={(e) => setField('whatsappMessage', e.target.value)}
              />
              <span className="aw-admin-field-hint">
                Placeholders: {'{productName}'}, {'{price}'}, {'{variants}'}, {'{quantity}'},{' '}
                {'{productUrl}'}
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className="aw-admin-settings-group">
          <legend>Homepage hero</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field">
              Small eyebrow label
              <input
                value={getContent('hero', 'eyebrow')}
                onChange={(e) => setContentValue('hero', 'eyebrow', e.target.value)}
                placeholder="Modern African Luxury"
              />
            </label>
            <label className="aw-admin-field">
              Headline
              <input
                value={getContent('hero', 'headline')}
                onChange={(e) => setContentValue('hero', 'headline', e.target.value)}
                placeholder="Elegance in Every Detail."
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Description
              <textarea
                rows={2}
                value={getContent('hero', 'description')}
                onChange={(e) => setContentValue('hero', 'description', e.target.value)}
                placeholder="Curated jewellery, fine timepieces and bespoke traditional attire…"
              />
            </label>
            <label className="aw-admin-field">
              Primary button label
              <input
                value={getContent('hero', 'primaryCtaText')}
                onChange={(e) => setContentValue('hero', 'primaryCtaText', e.target.value)}
                placeholder="Explore the Catalogue"
              />
            </label>
            <label className="aw-admin-field">
              Primary button link
              <input
                value={getContent('hero', 'primaryCtaUrl')}
                onChange={(e) => setContentValue('hero', 'primaryCtaUrl', e.target.value)}
                placeholder="/shop"
              />
            </label>
            <label className="aw-admin-field">
              Secondary button label
              <input
                value={getContent('hero', 'secondaryCtaText')}
                onChange={(e) => setContentValue('hero', 'secondaryCtaText', e.target.value)}
                placeholder="Book a Consultation"
              />
            </label>
            <label className="aw-admin-field">
              Secondary button link
              <input
                value={getContent('hero', 'secondaryCtaUrl')}
                onChange={(e) => setContentValue('hero', 'secondaryCtaUrl', e.target.value)}
                placeholder="https://wa.me/2348000000000"
              />
            </label>
            <ImageField
              label="Hero image"
              value={getContent('hero', 'imageUrl')}
              onChange={(url) => setContentValue('hero', 'imageUrl', url)}
              hint="Upload a photo, or paste a link."
            />
          </div>
        </fieldset>

        <fieldset className="aw-admin-settings-group">
          <legend>Brand story</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field aw-admin-field-wide">
              Heading
              <input
                value={getContent('brand-story', 'heading')}
                onChange={(e) => setContentValue('brand-story', 'heading', e.target.value)}
                placeholder="A House Built on Heritage"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Story text
              <textarea
                rows={3}
                value={getContent('brand-story', 'body')}
                onChange={(e) => setContentValue('brand-story', 'body', e.target.value)}
                placeholder="Share the craft and story behind AWWALSHOP."
              />
            </label>
            <ImageField
              label="Brand story image"
              value={getContent('brand-story', 'imageUrl')}
              onChange={(url) => setContentValue('brand-story', 'imageUrl', url)}
              hint="Upload a photo, or paste a link."
            />
          </div>
        </fieldset>

        <fieldset className="aw-admin-settings-group">
          <legend>Delivery &amp; opening hours</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field aw-admin-field-wide">
              Delivery information
              <textarea
                rows={2}
                value={form.deliveryInfo}
                onChange={(e) => setField('deliveryInfo', e.target.value)}
                placeholder="Complimentary insured delivery within Nigeria."
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Processing time information
              <textarea
                rows={2}
                value={form.processingInfo}
                onChange={(e) => setField('processingInfo', e.target.value)}
                placeholder="Ready-to-wear pieces ship within 3–5 working days."
              />
            </label>
            <label className="aw-admin-field">
              Monday – Friday hours
              <input
                value={form.openingHours.weekdays}
                onChange={(e) => setHours('weekdays', e.target.value)}
                placeholder="9:00 AM – 6:00 PM"
              />
            </label>
            <label className="aw-admin-field">
              Saturday hours
              <input
                value={form.openingHours.saturday}
                onChange={(e) => setHours('saturday', e.target.value)}
                placeholder="10:00 AM – 4:00 PM"
              />
            </label>
            <label className="aw-admin-field">
              Sunday hours
              <input
                value={form.openingHours.sunday}
                onChange={(e) => setHours('sunday', e.target.value)}
                placeholder="Closed"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="aw-admin-settings-group">
          <legend>Social links &amp; SEO</legend>
          <div className="aw-admin-form-grid">
            <label className="aw-admin-field">
              Instagram URL
              <input
                type="url"
                value={form.socialLinks.instagram}
                onChange={(e) => setSocial('instagram', e.target.value)}
                placeholder="https://instagram.com/awwalshop"
              />
            </label>
            <label className="aw-admin-field">
              Facebook URL
              <input
                type="url"
                value={form.socialLinks.facebook}
                onChange={(e) => setSocial('facebook', e.target.value)}
                placeholder="https://facebook.com/awwalshop"
              />
            </label>
            <label className="aw-admin-field">
              X / Twitter URL
              <input
                type="url"
                value={form.socialLinks.twitter}
                onChange={(e) => setSocial('twitter', e.target.value)}
                placeholder="https://x.com/awwalshop"
              />
            </label>
            <label className="aw-admin-field">
              TikTok URL
              <input
                type="url"
                value={form.socialLinks.tiktok}
                onChange={(e) => setSocial('tiktok', e.target.value)}
                placeholder="https://tiktok.com/@awwalshop"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              YouTube URL
              <input
                type="url"
                value={form.socialLinks.youtube}
                onChange={(e) => setSocial('youtube', e.target.value)}
                placeholder="https://youtube.com/@awwalshop"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Default SEO title
              <input
                maxLength={70}
                value={form.seoTitle}
                onChange={(e) => setField('seoTitle', e.target.value)}
                placeholder="AWWALSHOP — Elegance in Every Detail"
              />
            </label>
            <label className="aw-admin-field aw-admin-field-wide">
              Default SEO description
              <textarea
                rows={2}
                maxLength={160}
                value={form.seoDescription}
                onChange={(e) => setField('seoDescription', e.target.value)}
                placeholder="Discover premium jewellery, bespoke native attire, timepieces and lifestyle products."
              />
            </label>
          </div>
        </fieldset>
      </div>

      <div className="aw-admin-form-actions">
        <button type="submit" className="aw-admin-btn" disabled={pending}>
          {pending ? 'Saving…' : 'Save content'}
        </button>
        {saved ? <p className="aw-admin-saved">✓ Content saved.</p> : null}
        {error ? <p className="aw-admin-error">{error}</p> : null}
      </div>
    </form>
  )
}
