import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import ProductCard from '@/components/storefront/ProductCard'
import { normalizeGoogleDriveImageUrl } from '@/lib/utils'
import { getPublicSettings, getVisibleCategories, getCatalogue } from '@/lib/storefront'

export const metadata = {
  title: 'AWWALSHOP — Elegance in Every Detail',
  description:
    'Discover premium jewellery, bespoke native attire, timepieces and lifestyle products at AWWALSHOP. Modern African Luxury.',
}

export default async function HomePage() {
  const [settings, categories, catalogue] = await Promise.all([
    getPublicSettings(),
    getVisibleCategories(),
    getCatalogue({}),
  ])

  const whatsappNumber =
    settings?.whatsappNumber ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    '+2348000000000'
  const conciergeHref = `https://wa.me/${whatsappNumber.replace(
    /[^\d]/g,
    ''
  )}?text=${encodeURIComponent(
    'Hello Awwalshop, I would like to inquire about your collection.'
  )}`
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://awwalshop.vercel.app'
  const businessName = settings?.businessName || process.env.NEXT_PUBLIC_BUSINESS_NAME || 'AWWALSHOP'
  const hasCatalogueContent = catalogue.products.length > 0 || categories.length > 0
  const currencySymbol = settings?.currencySymbol ?? '₦'
  const featuredProducts = catalogue.products.slice(0, 5)
  const sampleProducts = [
    {
      name: 'Aurelia Diamond Halo Ring',
      category: 'Fine Jewellery',
      description: '18k champagne gold with a halo of lab-grown diamonds.',
      imageUrl:
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1400&q=80',
      samplePrice: '₦1,090,000',
      detail: 'Seed example · 10 to 14 day lead time',
    },
    {
      name: 'Ife Gold Layered Necklace',
      category: 'Fine Jewellery',
      description: 'Three graduated gold-vermeil chains inspired by Ife regalia.',
      imageUrl:
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=80',
      samplePrice: '₦685,000',
      detail: 'Seed example · 3 to 5 day lead time',
    },
    {
      name: 'Adire Silk Kaftan',
      category: 'Traditional Attire',
      description: 'A silk kaftan with hand-painted Adire-inspired motifs.',
      imageUrl:
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1400&q=80',
      samplePrice: '₦480,000',
      detail: 'Seed example · bespoke sizing',
    },
  ].filter(
    (sample) =>
      !featuredProducts.some(
        (product) => product.name.toLowerCase() === sample.name.toLowerCase()
      )
  ).slice(0, Math.max(0, 5 - featuredProducts.length))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: businessName,
    url: siteUrl,
    description: settings?.tagline || 'Modern African luxury catalogue.',
    telephone: whatsappNumber,
    sameAs: [],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#faf8f5_0%,#fff_100%)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_8%,rgba(197,164,109,0.22),transparent_52%),radial-gradient(ellipse_at_12%_82%,rgba(197,164,109,0.12),transparent_55%)]"
        />
        <div className="container-brand relative py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="eyebrow mx-auto">
              <span className="h-px w-6 bg-gold" />
              Modern African Luxury
            </p>
            <h1 className="mt-6 font-heading text-4xl leading-[1.02] text-espresso sm:text-6xl lg:text-7xl">
              Elegance in Every Detail
            </h1>
            <p className="mt-5 mx-auto max-w-2xl text-sm leading-relaxed text-taupe sm:text-base">
              Curated jewellery, fine timepieces and bespoke traditional attire — thoughtfully selected for gifts, celebrations and everyday elegance.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/shop" className="btn btn-primary">
                Explore the Catalogue
                <ArrowRight size={16} />
              </Link>
              <a
                href={conciergeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border border-line-strong text-espresso hover:border-gold hover:text-espresso"
              >
                Speak to a Concierge
              </a>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-4 lg:grid-cols-4">
              {categories.slice(0, 4).map((category, index) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="group overflow-hidden rounded-xl border border-line bg-white text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-card-hover"
                >
                  <div className="relative aspect-[1.35/1] overflow-hidden bg-sand/50">
                    {category.imageUrl ? (
                      <img
                        src={normalizeGoogleDriveImageUrl(category.imageUrl)}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className={`flex h-full items-end p-3 ${
                          index % 4 === 0
                            ? 'bg-[linear-gradient(145deg,#ede5d8,#c5a36c)]'
                            : index % 4 === 1
                              ? 'bg-[linear-gradient(145deg,#5e665b,#b69a66)]'
                              : index % 4 === 2
                                ? 'bg-[linear-gradient(145deg,#303d39,#9c8055)]'
                                : 'bg-[linear-gradient(145deg,#d8c6a9,#a5795c)]'
                        }`}
                      >
                        <span className="font-heading text-4xl font-semibold text-white/75">
                          0{index + 1}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-espresso/45 to-transparent" />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h2 className="font-heading text-base leading-tight text-espresso sm:text-xl">
                      {category.name}
                    </h2>
                    <div className="mt-2 flex items-center justify-between border-t border-gold/30 pt-2">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-taupe">
                        {category.count} {category.count === 1 ? 'piece' : 'pieces'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7a623a]">
                        View <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {!hasCatalogueContent && (
        <section className="container-brand py-14 sm:py-20">
          <div className="mx-auto max-w-2xl rounded-[1.5rem] border border-line bg-white/70 p-8 text-center shadow-soft sm:p-10">
            <p className="eyebrow mx-auto">
              <span className="h-px w-6 bg-gold" />
              The Collection
            </p>
            <h2 className="mt-4 font-heading text-3xl text-espresso sm:text-4xl">
              Our catalogue is being curated
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-taupe sm:text-base">
              New pieces are being added. In the meantime, speak with our concierge for personalised recommendations and availability.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href={conciergeHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Chat on WhatsApp
                <ArrowRight size={16} />
              </a>
              <Link href="/contact" className="btn border border-line-strong text-espresso hover:border-gold hover:text-espresso">
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="container-brand pb-16 sm:pb-24">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">
              <span className="h-px w-6 bg-gold" />
              The Collection
            </p>
            <h2 className="mt-3 font-heading text-3xl text-espresso sm:text-4xl">
              Featured Pieces
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-taupe">
              Explore current favourites and preview a few concepts from the wider collection.
              Sample concepts are not listed for sale.
            </p>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 text-sm text-taupe transition-colors hover:text-espresso"
          >
            View all pieces
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencySymbol={currencySymbol}
              whatsappNumber={whatsappNumber}
            />
          ))}
          {sampleProducts.map((product) => (
            <article
              key={product.name}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-sand/40">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#8b704b] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
                  Sample concept
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-taupe">
                  {product.category}
                </p>
                <h3 className="mt-1 font-heading text-base leading-snug text-espresso">
                  {product.name}
                </h3>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-relaxed text-taupe">
                  {product.description}
                </p>
                <p className="mt-3 font-semibold text-espresso">
                  {product.samplePrice}
                  <span className="ml-1 text-[9px] font-normal text-taupe">
                    sample price
                  </span>
                </p>
                <p className="mt-1 text-[10px] text-taupe">{product.detail}</p>
                <p className="mt-auto border-t border-line pt-3 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#7a623a]">
                  Preview only · not available to order
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container-brand pb-16 sm:pb-24">
          <div className="mb-8 text-center">
            <p className="eyebrow mx-auto">
              <span className="h-px w-6 bg-gold" />
              Browse by Category
            </p>
            <h2 className="mt-3 font-heading text-3xl text-espresso sm:text-4xl">
              Curated Collections
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="group relative overflow-hidden rounded-[1.25rem] border border-line"
              >
                <div className="aspect-[16/10] w-full bg-sand/40">
                  {category.imageUrl ? (
                    <img
                      src={normalizeGoogleDriveImageUrl(category.imageUrl)}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-sand/60 to-ivory" />
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/90 via-espresso/50 to-transparent p-6">
                  <h3 className="font-heading text-xl text-ivory">{category.name}</h3>
                  <p className="mt-1 text-sm text-ivory/70">
                    {category.count} {category.count === 1 ? 'piece' : 'pieces'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
