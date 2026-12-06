/**
 * Typed, authored help content for the admin help centre and the Guide tab.
 *
 * Kept as plain data (not database content) so the guide never depends on the
 * CMS editors and adding a new article is just adding an object to the array.
 * All fields are serialisable so they can be passed into the client UI.
 */

export type AdminGuideIcon =
  | 'dashboard'
  | 'navigation'
  | 'products'
  | 'categories'
  | 'collections'
  | 'publishing'
  | 'media'
  | 'content'
  | 'settings'
  | 'seo'
  | 'whatsapp'
  | 'storefront'
  | 'security'
  | 'quality'
  | 'help'

export interface AdminGuideStep {
  title: string
  paragraphs: string[]
  /** Optional deep link to the screen this step talks about. */
  href?: string
  hrefLabel?: string
  /** Opens the deep link in a new tab (used for storefront links). */
  external?: boolean
}

export interface AdminGuide {
  slug: string
  title: string
  category: string
  summary: string
  icon: AdminGuideIcon
  keywords: string[]
  intro: string
  steps: AdminGuideStep[]
  tips?: string[]
  /** Slugs of related guides, shown at the end of the article. */
  related?: string[]
}

export const defaultAdminGuideSlug = 'getting-started'

export const adminGuides: AdminGuide[] = [
  {
    slug: 'getting-started',
    title: 'Getting started with your admin',
    category: 'Basics',
    summary:
      'Learn your way around the dashboard, set up the essentials, understand Draft vs Published, and follow the everyday workflow for keeping the store current.',
    icon: 'dashboard',
    keywords: [
      'start',
      'overview',
      'dashboard',
      'navigation',
      'first time',
      'onboarding',
      'publish',
      'workflow',
      'checklist',
    ],
    intro:
      'This is your control room. Everything you change here feeds the public storefront, so a few minutes getting familiar with the layout will save you time later.',
    steps: [
      {
        title: 'Sign in and open the dashboard',
        paragraphs: [
          'Go to /admin/login and enter the admin password. There is no username field — the account is selected by the ADMIN_EMAIL setting. A successful sign-in returns you to the admin page you originally requested.',
          'The session lasts up to a week, so you will not be asked for the password every day. Use Sign out in the top-right whenever you finish on a shared device.',
        ],
        href: '/admin/login',
        hrefLabel: 'Open the sign-in page',
      },
      {
        title: 'Find your way around',
        paragraphs: [
          'The top bar always shows the Awwalshop Admin badge, a Guide button, a View store button and Sign out. On a phone the button labels collapse to icons, but they work the same way.',
          'Below the top bar, the section tabs switch between Settings, Products, Categories, Collections, Media and Guide. On a phone these tabs live behind the “Sections” button so they do not crowd the screen.',
        ],
        href: '/admin',
        hrefLabel: 'Go to the dashboard',
      },
      {
        title: 'Set up the essentials first',
        paragraphs: [
          'Before adding lots of products, open Settings and confirm the business name, tagline, email, phone, showroom address, WhatsApp number and currency. These details appear across the storefront and in every WhatsApp order message.',
          'While you are there, set the homepage hero, brand story, delivery information, opening hours, social links and default SEO. The Settings guide walks through every field.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Open settings',
      },
      {
        title: 'Build the structure',
        paragraphs: [
          'Create the categories customers will browse from (for example Fine Jewellery or Kaftans), then add any curated collections such as New Arrivals or Signature Luxury. Categories and collections can be hidden without deleting them.',
          'You only need to create these once. Afterwards, each product is assigned to one category and as many collections as you like.',
        ],
        href: '/admin?tab=categories',
        hrefLabel: 'Open categories',
      },
      {
        title: 'Add your first products',
        paragraphs: [
          'Open Products, click “+ Add product”, and complete the name, slug, price, category and descriptions. Add images or video, then choose whether the product is visible on the site.',
          'New products can stay hidden while you prepare them. Publish only when the photo, copy, price and availability are all correct.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Open products',
      },
      {
        title: 'Preview, publish and keep it fresh',
        paragraphs: [
          'Use View store to open the public site in a new tab. Browse the catalogue, open the product you just edited and check it on a phone width too.',
          'For everyday changes — a new price, a different photo, an availability update — reopen the same product, make the change and press Save. Always press Save before navigating away; there is no autosave.',
        ],
        href: '/shop',
        hrefLabel: 'Open the storefront',
        external: true,
      },
    ],
    tips: [
      'Every form has its own Save or Create button. Closing a form with unsaved edits asks you to confirm before discarding them.',
      'The Guide tab is searchable and is always available from the top bar. If you are unsure where a setting lives, search for the task in plain language.',
      'Nothing reaches customers until a product is marked “Visible on site” and the categories or collections it belongs to are also visible.',
    ],
    related: [
      'dashboard-and-navigation',
      'settings',
      'products',
      'publishing-and-visibility',
    ],
  },
  {
    slug: 'dashboard-and-navigation',
    title: 'Dashboard sections and navigation',
    category: 'Basics',
    summary:
      'Understand every tab, what the counters mean, how deep links work, and the fastest way to move between areas on desktop and mobile.',
    icon: 'navigation',
    keywords: [
      'navigation',
      'tabs',
      'sections',
      'menu',
      'counters',
      'counts',
      'url',
      'deep link',
      'header',
      'guide',
      'mobile',
    ],
    intro:
      'The admin is one dashboard with switchable sections rather than a separate page for every task. Learning the tabs makes every other guide easier to follow.',
    steps: [
      {
        title: 'Use the top bar',
        paragraphs: [
          'The top bar is always available. Guide opens the searchable help section, View store opens the public shop in a new tab, and Sign out ends your session immediately.',
          'The Awwalshop Admin badge also links back to the dashboard, so you can return to the default view from anywhere in the admin.',
        ],
        href: '/admin?tab=guide',
        hrefLabel: 'Open the Guide tab',
      },
      {
        title: 'Switch sections',
        paragraphs: [
          'Settings is the default section and controls site-wide content. Products manages catalogue items. Categories and Collections organise how those items are browsed. Media lists every image and video attached to products. Guide contains these instructions.',
          'The currently selected tab is dark and shows its icon in gold. On a narrow screen, tap Sections to open the same tab list as a dropdown.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Try the Products tab',
      },
      {
        title: 'Read the counters',
        paragraphs: [
          'Each section tab shows a count of the records in that section. Products, categories, collections and media counts are simple totals. Guide shows how many help articles are available.',
          'Settings does not show a count because its “records” are individual content fields rather than a list. Counts are for orientation, not sales or visitor analytics.',
        ],
      },
      {
        title: 'Use links and bookmarks',
        paragraphs: [
          'Changing tabs updates the address in your browser. A link such as /admin?tab=products reopens the Products section directly, and /admin?tab=collections opens Collections.',
          'After a page refresh the dashboard remembers the last tab you selected. The standalone help page can also be bookmarked at /admin/help.',
        ],
        href: '/admin?tab=collections',
        hrefLabel: 'Open Collections by link',
      },
      {
        title: 'Search the Guide',
        paragraphs: [
          'Open the Guide tab and type a task, a field name or a symptom into the search box — for example “discount”, “primary image” or “not showing”. The list narrows as you type.',
          'Select an article on the left and follow the numbered steps. Steps that have a matching screen include a direct link so you can act immediately.',
        ],
        href: '/admin?tab=guide',
        hrefLabel: 'Search the Guide',
      },
    ],
    tips: [
      'On mobile, the section menu closes automatically after you choose a tab.',
      'Press Escape or tap outside the Sections menu to close it without switching.',
      'The Guide tab stays inside the dashboard, so you can read a step and then switch to the section it describes without losing your place.',
    ],
    related: ['getting-started', 'settings', 'products', 'storefront'],
  },
  {
    slug: 'products',
    title: 'Products: add, edit and publish',
    category: 'Catalogue',
    summary:
      'Create a product, set prices and options, attach media, choose its category and collections, and control whether customers can see it.',
    icon: 'products',
    keywords: [
      'product',
      'create',
      'add',
      'edit',
      'price',
      'discount',
      'sku',
      'publish',
      'delete',
      'unpublish',
      'variant',
      'seo',
      'description',
      'stock',
    ],
    intro:
      'Products are the heart of your catalogue. Each product holds its own copy, pricing, photos, options and visibility settings, and every field you save is used by the storefront.',
    steps: [
      {
        title: 'Open and search the product list',
        paragraphs: [
          'Go to Products from the section tabs. The search box looks through name, category, SKU, slug, material, colour and size. You can add several words and they all have to match.',
          'Use the sort menu for newest, name A–Z, price low–high or price high–low. Filter by All / Visible only / Hidden only, or narrow the list to one category.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Go to products',
      },
      {
        title: 'Start a new product',
        paragraphs: [
          'Click “+ Add product”. Enter a clear name; the slug (the URL-friendly part of the public link) is generated as you type and can be edited. Add an internal SKU if you use one.',
          'Choose the category, set availability (Available, Made to order, Out of stock, Coming soon or Discontinued), then enter the regular price and an optional discount price. When a discount price is set, customers see that price.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Add a product',
      },
      {
        title: 'Describe the piece',
        paragraphs: [
          'The short description appears on catalogue cards; the full description appears on the product page. Use both — a concise hook and the fuller story of materials and craftsmanship.',
          'Material, Colour, Size, Weight, Processing time and Delivery note are optional summary fields. They help customers compare items and set expectations before they send a WhatsApp inquiry.',
        ],
      },
      {
        title: 'Add photos and video',
        paragraphs: [
          'In the Images & video panel, click “+ Upload file” to upload from your device or “+ Paste URL” to add an external image, MP4, YouTube or Vimeo link. The source is detected automatically.',
          'Select the Primary radio on the image customers should see first in the catalogue. Use Remove to take an item out of this product. The Media guide covers formats, limits and the shared library.',
        ],
        href: '/admin?tab=media',
        hrefLabel: 'Read the media guide',
      },
      {
        title: 'Add options and collections',
        paragraphs: [
          'Use Variants for choices such as Ring size, Metal or Finish. Each row has an option name, a value and an optional price adjustment (positive or negative) that is added to the base price.',
          'Tick any collections this piece belongs to. A product can sit in several curated edits even though it has only one category.',
        ],
      },
      {
        title: 'Control visibility and highlights',
        paragraphs: [
          '“Visible on site” decides whether the product is Published (customers can see it) or saved as a Draft (hidden). “Show price” lets you display a price-less inquiry listing when needed.',
          'Featured and New arrival are merchandising flags used to highlight the piece in storefront sections. Availability is separate from visibility: a published product can still be marked Out of stock.',
        ],
      },
      {
        title: 'Finish the advanced details',
        paragraphs: [
          'Open “Advanced — custom details & SEO” for an SEO title, SEO description and social share image. The Additional details rows are free-form specifications such as Stone: 1.0ct diamond or Dimensions: 18cm.',
          'If another product already has the same name in the same category, a duplicate warning appears before saving. Use Save anyway only when the pieces are genuinely separate; otherwise rename or merge the copy.',
        ],
      },
      {
        title: 'Edit, hide or remove later',
        paragraphs: [
          'Use Edit on any row to reopen the product. To take a piece down without losing its data, untick “Visible on site” and save rather than deleting it.',
          'Delete is permanent and asks for confirmation. If you may need the product again, hide it instead. After any save, refresh the storefront tab to see the change.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Back to products',
      },
    ],
    tips: [
      'A product can be saved without a category or image, but it will look incomplete on the storefront.',
      'Prices are stored as numbers and are not converted when you change currency — review product prices after a currency change.',
      'The duplicate check compares the product name and category, not the SKU. Give near-identical pieces distinct names.',
      'Closing a product form with unsaved edits asks you to confirm before discarding them.',
    ],
    related: [
      'media',
      'categories',
      'collections',
      'publishing-and-visibility',
      'quality-checklist',
    ],
  },
  {
    slug: 'publishing-and-visibility',
    title: 'Publishing, visibility and availability',
    category: 'Catalogue',
    summary:
      'Understand the difference between Draft and Published, hiding without deleting, category and collection visibility, price display and merchandising flags.',
    icon: 'publishing',
    keywords: [
      'publish',
      'unpublish',
      'draft',
      'visible',
      'hidden',
      'availability',
      'sold out',
      'featured',
      'new arrival',
      'show price',
      'status',
    ],
    intro:
      'Most “why can’t I see it?” questions are a visibility switch rather than a missing save. This guide explains every switch that decides what customers can see.',
    steps: [
      {
        title: 'Publish a product',
        paragraphs: [
          'Open the product and tick “Visible on site”, then press Create product or Save changes. In the product list the item’s tag changes from hidden to visible.',
          'Leave the box unticked to keep a Draft. Drafts remain editable in the admin but do not appear in the catalogue, search or category pages.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Review product status',
      },
      {
        title: 'Hide instead of delete',
        paragraphs: [
          'If a piece is seasonal or temporarily unavailable, untick “Visible on site” and save. It disappears from the storefront but keeps its photos, copy and links.',
          'Delete removes the product permanently. Use it only for genuine mistakes or items you will never restore.',
        ],
      },
      {
        title: 'Set availability separately',
        paragraphs: [
          'Availability tells customers how they can buy the piece: Available, Made to order, Out of stock, Coming soon or Discontinued. It does not hide the product.',
          'A product can be Published and Out of stock at the same time — useful when you still want customers to see the design and inquire about a restock.',
        ],
      },
      {
        title: 'Use merchandising flags carefully',
        paragraphs: [
          'Featured highlights the piece in featured areas. New arrival marks it as part of the newest edit. Both are independent of visibility.',
          '“Show price” controls whether the price is displayed. Turn it off only if you intend customers to inquire without seeing a price.',
        ],
      },
      {
        title: 'Check categories and collections too',
        paragraphs: [
          'A product can be visible while its category or collection is hidden. Open Categories or Collections, edit the group and check “Visible on site”.',
          'Display order controls where the group appears among others. Lower numbers appear first.',
        ],
        href: '/admin?tab=categories',
        hrefLabel: 'Check category visibility',
      },
      {
        title: 'Verify on the storefront',
        paragraphs: [
          'Open View store, search for the product and open its page. Confirm the price, availability and images look right. Refresh the storefront tab after saving — an old tab can show cached content.',
        ],
        href: '/shop',
        hrefLabel: 'Open the storefront',
        external: true,
      },
    ],
    tips: [
      'Visibility changes take effect after you press Save on the form, not when you toggle the checkbox.',
      'If a category looks empty, check both that the category is visible and that its products are published.',
      'Hiding is reversible; deleting is not.',
    ],
    related: ['products', 'categories', 'collections', 'storefront', 'troubleshooting'],
  },
  {
    slug: 'categories',
    title: 'Categories and subcategories',
    category: 'Catalogue',
    summary:
      'Organise the catalogue into browsable categories, nest subcategories, control visibility and arrange the order customers see.',
    icon: 'categories',
    keywords: [
      'category',
      'subcategory',
      'parent',
      'visible',
      'visibility',
      'sort order',
      'image',
      'taxonomy',
      'uncategorised',
    ],
    intro:
      'Categories are the main way customers browse the shop. You can keep them flat or nest a child category under a parent — for example Jewellery → Rings.',
    steps: [
      {
        title: 'Create a category',
        paragraphs: [
          'Open Categories and click “+ Add category”. Give it a name and a slug, then choose a parent only if this should appear as a subcategory.',
          'Add a short description, an optional image, and a display order. Lower display-order numbers appear first. Leave “Visible on site” ticked when customers should see it.',
        ],
        href: '/admin?tab=categories',
        hrefLabel: 'Add a category',
      },
      {
        title: 'Choose a parent for subcategories',
        paragraphs: [
          'A category with no parent is top-level. Selecting a parent nests this category beneath it in the category list and storefront navigation.',
          'The parent menu never offers the category itself, so you cannot make an item its own parent. Keep nesting shallow — one or two levels is easiest for customers.',
        ],
      },
      {
        title: 'Find and edit categories',
        paragraphs: [
          'Search by name, slug, parent or description, then sort by display order, name or newest. The visibility filter shows only visible or only hidden groups.',
          'Click Edit on a row to change any field. The visibility checkbox inside the form is what hides or shows the category.',
        ],
        href: '/admin?tab=categories',
        hrefLabel: 'Go to categories',
      },
      {
        title: 'Put products in a category',
        paragraphs: [
          'Categories do not contain products directly — each product selects its category. Open a product, choose the category in the Category field and save.',
          'A product belongs to one category at a time, but can belong to many collections.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Go to products',
      },
      {
        title: 'Delete with care',
        paragraphs: [
          'Delete asks for confirmation. Products in a deleted category are not deleted, but they become uncategorised and stop appearing under that browse path.',
          'If you only want to remove the category from the storefront, edit it and untick “Visible on site” instead.',
        ],
      },
    ],
    tips: [
      'Use short, familiar category names so customers can scan the shop quickly.',
      'Give each category a distinct slug; duplicates make public links confusing.',
      'If a subcategory seems missing, check that both it and its parent are visible.',
    ],
    related: ['products', 'collections', 'publishing-and-visibility', 'storefront'],
  },
  {
    slug: 'collections',
    title: 'Curated collections',
    category: 'Merchandising',
    summary:
      'Group products into themed edits such as New Arrivals or Signature Luxury, and control where they appear on the storefront.',
    icon: 'collections',
    keywords: [
      'collection',
      'curate',
      'edit',
      'banner',
      'visible',
      'sort order',
      'merchandising',
      'gift guide',
      'seasonal',
    ],
    intro:
      'Collections are editorial groups that cut across categories — ideal for seasonal edits, gift guides or a signature range.',
    steps: [
      {
        title: 'Create a collection',
        paragraphs: [
          'Open Collections and click “+ Add collection”. Add a name, slug, description and optional banner image.',
          'Set the display order to control where it appears among other collections. Keep “Visible on site” ticked when it should be live.',
        ],
        href: '/admin?tab=collections',
        hrefLabel: 'Add a collection',
      },
      {
        title: 'Add products to it',
        paragraphs: [
          'Open any product in the product editor and tick this collection in the Collections checkbox list, then save. A product can belong to more than one collection.',
          'Because membership is managed from the product, adding a new piece to a collection does not change its category.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Go to products',
      },
      {
        title: 'Review and manage the collection',
        paragraphs: [
          'The collection list shows the slug, how many pieces it contains and its description. Use Edit to change details or toggle visibility.',
          'Search by name, slug or description, sort by display order, name or newest, and filter to visible or hidden collections.',
        ],
        href: '/admin?tab=collections',
        hrefLabel: 'Go to collections',
      },
      {
        title: 'Preview the edit',
        paragraphs: [
          'Open View store and check the collections area. The public collection page only shows products that are themselves visible, so an apparently short collection may contain drafts.',
        ],
        href: '/shop',
        hrefLabel: 'Open the storefront',
        external: true,
      },
    ],
    tips: [
      'Keep collection names short and evocative — they work like shelf labels in a physical store.',
      'A hidden collection stays in the admin but disappears from the storefront.',
      'Delete removes the collection grouping only; the products themselves remain in the catalogue.',
    ],
    related: ['products', 'categories', 'publishing-and-visibility', 'storefront'],
  },
  {
    slug: 'media',
    title: 'Photos, video and the media library',
    category: 'Assets',
    summary:
      'Upload images and video, paste external media links, choose a primary image and find or reuse assets from the shared media library.',
    icon: 'media',
    keywords: [
      'media',
      'image',
      'photo',
      'video',
      'upload',
      'vercel blob',
      'youtube',
      'vimeo',
      'primary',
      'gallery',
      'library',
      'alt text',
      'caption',
    ],
    intro:
      'You can host media in the admin or link to media that lives elsewhere. Both work anywhere a product gallery is shown.',
    steps: [
      {
        title: 'Upload from your device',
        paragraphs: [
          'In a product’s Images & video panel, click “+ Upload file” and choose one or more files. Uploads show progress and a message if a file is rejected.',
          'Images may be up to 10 MB and videos up to 100 MB. The uploader accepts JPEG, PNG, WebP, AVIF and GIF images, and MP4, WebM or MOV video. Large photos are downscaled in the browser before upload when possible.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Open a product',
      },
      {
        title: 'Where uploads are stored',
        paragraphs: [
          'On a normal server the files are saved under public/uploads. On Vercel, where the filesystem is read-only, uploads go to Vercel Blob when BLOB_READ_WRITE_TOKEN is configured.',
          'You do not need to choose a location in the admin — the site picks the configured storage automatically.',
        ],
      },
      {
        title: 'Use external links',
        paragraphs: [
          'Click “+ Paste URL” and paste a direct image, MP4, YouTube or Vimeo link. The app detects the source and shows the right player or image automatically.',
          'External links are ideal for large video files or media already hosted on a CDN. Use a stable public URL, not a temporary download link.',
        ],
      },
      {
        title: 'Choose the main image',
        paragraphs: [
          'Select the Primary radio on the image customers should see first in catalogue cards and social previews. Only one item per product is primary.',
          'Media order follows the order of the entries in the product form; drag-and-drop reordering is not available yet. To rearrange the gallery, remove and re-add items in the order you want, then save.',
        ],
      },
      {
        title: 'Browse the shared media library',
        paragraphs: [
          'The Media tab lists every image and video attached to a product. Search by product name, alt text, caption or URL, and filter to images or videos only.',
          'Copy URL puts the asset link on your clipboard so you can reuse it in Settings, a category image or a collection banner. Open views the original file in a new tab.',
        ],
        href: '/admin?tab=media',
        hrefLabel: 'Open the media library',
      },
      {
        title: 'Manage images in Settings and groups',
        paragraphs: [
          'Category images, collection banners, the homepage hero and the brand story use the same image field: upload a file, paste a URL or remove the current image.',
          'Image fields show a live preview so you can confirm the right asset is selected before saving.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Open image fields',
      },
    ],
    tips: [
      'Use bright, consistent, square-ish images — they crop best on catalogue cards.',
      'If an upload is rejected, check the file type and size first, then try an external image URL.',
      'Deleting a product may also remove its uploaded media from storage; reuse an asset via Copy URL only if you intend to keep it.',
    ],
    related: ['products', 'categories', 'collections', 'settings'],
  },
  {
    slug: 'homepage-content',
    title: 'Homepage hero and brand story',
    category: 'Content',
    summary:
      'Edit the words, buttons and images customers see on the homepage without touching code.',
    icon: 'content',
    keywords: [
      'homepage',
      'hero',
      'headline',
      'tagline',
      'button',
      'cta',
      'brand story',
      'image',
      'content',
      'copy',
    ],
    intro:
      'The homepage is built from fields in Settings. Changes are saved with the rest of the settings form and appear on the public site after a refresh.',
    steps: [
      {
        title: 'Open the homepage fields',
        paragraphs: [
          'Go to Settings and find the Homepage hero and Brand story groups. They sit between the WhatsApp/currency settings and the delivery/opening-hours settings.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Open settings',
      },
      {
        title: 'Write the hero',
        paragraphs: [
          'The small eyebrow label sits above the headline. The headline should be short and distinctive; the description can carry the main brand promise.',
          'Primary and secondary buttons each have a label and a link. Use a path such as /shop for a page on this site, or a full URL such as https://wa.me/234… for an external destination.',
        ],
      },
      {
        title: 'Add the hero image',
        paragraphs: [
          'Use the Hero image field to upload a photo or paste an image URL. Check the preview before saving; a wide, high-quality image works best behind the hero copy.',
        ],
      },
      {
        title: 'Tell the brand story',
        paragraphs: [
          'The Brand story group has a heading, story text and image. Keep the text focused on heritage, craft or service — it is a narrative section rather than a product description.',
        ],
      },
      {
        title: 'Save and preview',
        paragraphs: [
          'Click Save content at the bottom of Settings. Open View store and check the homepage on desktop and phone widths. If you change a button link, test that it goes to the right place.',
        ],
        href: '/shop',
        hrefLabel: 'Preview the homepage',
        external: true,
      },
    ],
    tips: [
      'There is no autosave. Save content applies the hero, brand story, business details and SEO changes together.',
      'If a button should open WhatsApp, use the full https://wa.me/<number> link rather than just the number.',
      'Keep headlines short enough to fit on a phone without wrapping awkwardly.',
    ],
    related: ['settings', 'storefront', 'seo-and-sharing'],
  },
  {
    slug: 'settings',
    title: 'Business settings',
    category: 'Configuration',
    summary:
      'Update business identity, contact details, WhatsApp ordering, currency, homepage content, delivery information, opening hours, social links and default SEO.',
    icon: 'settings',
    keywords: [
      'settings',
      'business',
      'name',
      'tagline',
      'whatsapp',
      'phone',
      'email',
      'address',
      'hours',
      'currency',
      'delivery',
      'social',
      'seo',
      'homepage',
    ],
    intro:
      'Settings are global: save a change here and it is used across the whole storefront and in every WhatsApp order message.',
    steps: [
      {
        title: 'Update brand and contact details',
        paragraphs: [
          'Open Settings and check the business name, tagline, email address, contact phone and showroom address. These appear in the storefront header, footer, contact areas and shared page metadata.',
          'The business name is required. Keep the contact details accurate — they are the fallback when a customer does not use WhatsApp.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Go to settings',
      },
      {
        title: 'Set WhatsApp ordering and currency',
        paragraphs: [
          'Enter the WhatsApp number customers should reach, including the country code, and edit the default inquiry message. The message supports {productName}, {price}, {variants}, {quantity} and {productUrl}.',
          'Choose the currency code (NGN, USD, GBP or EUR) and the symbol shown with prices. The symbol is what customers see; prices themselves are not converted.',
        ],
      },
      {
        title: 'Edit homepage content',
        paragraphs: [
          'The Homepage hero and Brand story groups control the public homepage copy, buttons and images. The Homepage content guide explains each field.',
        ],
      },
      {
        title: 'Add delivery and opening hours',
        paragraphs: [
          'Delivery information and processing-time information set expectations before a customer inquires. Opening hours are split into Monday–Friday, Saturday and Sunday.',
          'Write “Closed” for days you do not operate rather than leaving the field blank if you want the closure to be explicit.',
        ],
      },
      {
        title: 'Add social links and default SEO',
        paragraphs: [
          'Paste full profile URLs for Instagram, Facebook, X, TikTok and YouTube to show them in the footer. Empty fields are simply omitted.',
          'The default SEO title and description shape how the site appears in search results and shared previews. Product-specific SEO can be set per product in its Advanced section.',
        ],
      },
      {
        title: 'Save and verify',
        paragraphs: [
          'Click Save content. A confirmation appears when the save succeeds; errors appear beside the button. Then open the storefront and check the header, footer, contact details and homepage.',
        ],
        href: '/shop',
        hrefLabel: 'Check the storefront',
        external: true,
      },
    ],
    tips: [
      'Use a WhatsApp Business number that is monitored during your opening hours.',
      'If you change currency, review product prices too — prices are stored as numbers, not converted automatically.',
      'Settings has no autosave; the single Save content button applies all groups on the page.',
    ],
    related: [
      'homepage-content',
      'seo-and-sharing',
      'whatsapp-ordering',
      'storefront',
    ],
  },
  {
    slug: 'seo-and-sharing',
    title: 'SEO, slugs and link previews',
    category: 'Content',
    summary:
      'Control page titles, descriptions and share images so the shop looks correct in Google results, WhatsApp previews and social posts.',
    icon: 'seo',
    keywords: [
      'seo',
      'search',
      'google',
      'title',
      'description',
      'slug',
      'share image',
      'social preview',
      'metadata',
      'open graph',
    ],
    intro:
      'SEO fields do not change the visible product page — they change the title, description and image shown when a page is indexed or shared.',
    steps: [
      {
        title: 'Set the site-wide defaults',
        paragraphs: [
          'In Settings, the Default SEO title and Default SEO description apply wherever a page does not have its own values. Keep the title near 60–70 characters and the description near 150–160.',
          'Write them as a clear invitation to visit the shop, not as a list of keywords.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Open SEO settings',
      },
      {
        title: 'Add product-specific SEO',
        paragraphs: [
          'In a product, open “Advanced — custom details & SEO”. The SEO title, SEO description and Social share image URL override the site defaults for that product.',
          'Leave them blank if the product name, descriptions and primary image already tell the right story.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Open a product',
      },
      {
        title: 'Choose a useful share image',
        paragraphs: [
          'The Social share image URL should point to a landscape image that still reads well when cropped square. Paste a full https:// URL, usually by copying one from the Media tab.',
          'If no social share image is set, the site falls back to the product’s primary image.',
        ],
        href: '/admin?tab=media',
        hrefLabel: 'Find a media URL',
      },
      {
        title: 'Keep slugs clean',
        paragraphs: [
          'The slug is the last part of the public URL, for example /products/aurelia-diamond-halo-ring. It is generated from the name when you create a product or category and can be edited.',
          'Changing a slug changes the public link. Avoid changing slugs on products you have already shared or advertised unless you are comfortable with the old link breaking.',
        ],
      },
    ],
    tips: [
      'Do not repeat the business name in every product SEO title if the site already appends it.',
      'Use the same language customers use when searching — material, product type and a standout detail.',
      'After changing SEO, use View store and share the page in a private message to check the preview before announcing it.',
    ],
    related: ['settings', 'products', 'homepage-content', 'storefront'],
  },
  {
    slug: 'whatsapp-ordering',
    title: 'How WhatsApp ordering works',
    category: 'Orders',
    summary:
      'Understand the order button on product pages, edit the prefilled message and make sure every inquiry reaches the right number.',
    icon: 'whatsapp',
    keywords: [
      'whatsapp',
      'order',
      'ordering',
      'message',
      'template',
      'placeholder',
      'inquiry',
      'number',
      'checkout',
      'variants',
    ],
    intro:
      'Awwalshop is a catalogue, not an online checkout. Customers build their order on a product page and send it to you on WhatsApp.',
    steps: [
      {
        title: 'See what the customer sees',
        paragraphs: [
          'On a published product page, the customer chooses a variant and quantity and taps the WhatsApp order button. The app opens WhatsApp with a prefilled message containing the product name, price, selected variants, quantity and a link back to the product.',
          'The product link includes tracking parameters so you can tell that the visit came from a WhatsApp inquiry.',
        ],
        href: '/shop',
        hrefLabel: 'View the storefront',
        external: true,
      },
      {
        title: 'Edit the message template',
        paragraphs: [
          'Open Settings and find the Default inquiry message field. Keep the placeholders exactly as written — {productName}, {price}, {variants}, {quantity} and {productUrl} — and write your own wording around them.',
          'You can add a greeting, a delivery note or a request for the customer’s location. Text outside the placeholders is sent exactly as typed.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Edit the message',
      },
      {
        title: 'Check the destination number',
        paragraphs: [
          'The WhatsApp number in Settings must include the country code, for example +2348000000000. Save the settings, then open a product on the storefront and tap the order button.',
          'Confirm that WhatsApp opens the correct chat with the right product name, price, variant and quantity.',
        ],
      },
      {
        title: 'Keep prices and options current',
        paragraphs: [
          'The message is built from saved product data when the customer taps the button. If a price or variant changes, update the product and save so future inquiries carry the correct details.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Review products',
      },
    ],
    tips: [
      'Proofread the template before saving — a typo is sent to every customer.',
      'Use a number that has WhatsApp installed and is monitored during opening hours.',
      'If the button opens the wrong chat, the number is almost always missing a country code or contains an extra leading zero.',
    ],
    related: ['products', 'settings', 'storefront', 'troubleshooting'],
  },
  {
    slug: 'storefront',
    title: 'What customers see on the storefront',
    category: 'Storefront',
    summary:
      'Preview the public site and understand which admin settings control the homepage, catalogue, filters and product pages.',
    icon: 'storefront',
    keywords: [
      'storefront',
      'shop',
      'preview',
      'homepage',
      'catalogue',
      'filter',
      'search',
      'public',
      'customer',
      'mobile',
    ],
    intro:
      'The storefront is the public face of everything you maintain in the admin. Preview it often — it is the quickest way to catch a missing image, a hidden product or a price that looks wrong.',
    steps: [
      {
        title: 'Open the public site',
        paragraphs: [
          'Use View store in the top bar. It opens the public shop in a new tab so you can keep the admin open alongside it.',
          'The same storefront is available from the footer and navigation on the public site. Bookmark it if you check it frequently.',
        ],
        href: '/shop',
        hrefLabel: 'Open the shop',
        external: true,
      },
      {
        title: 'Know what is live',
        paragraphs: [
          'Published products appear in the catalogue and searches. Visible categories and collections become browse filters and curated edits. Settings control the business name, tagline, homepage hero, brand story, currency, contact details, social links and SEO metadata.',
          'Draft products and hidden categories or collections stay out of the public experience until you make them visible.',
        ],
      },
      {
        title: 'Test the catalogue',
        paragraphs: [
          'From the shop, try searching, filtering by category or collection, and sorting. Open a product and check its gallery, descriptions, specifications, variants and WhatsApp button.',
          'If something is missing, go back to the matching admin tab: Products, Categories, Collections, Media or Settings.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Review products',
      },
      {
        title: 'Test on a phone',
        paragraphs: [
          'Most customers browse on mobile. Narrow the browser window or open the shop on your phone and check that the menu, filters, images and WhatsApp button are easy to use.',
          'Long product names and wide images are the most common causes of awkward mobile layouts.',
        ],
      },
    ],
    tips: [
      'After publishing changes, refresh the storefront tab — an old tab may still show cached content.',
      'The public site only shows the current saved state of the admin, so save before you switch tabs.',
      'Use the product page URL from the storefront when sharing a specific piece.',
    ],
    related: [
      'products',
      'publishing-and-visibility',
      'settings',
      'getting-started',
    ],
  },
  {
    slug: 'admin-account',
    title: 'Your admin account and password',
    category: 'Account',
    summary:
      'How sign-in works, how to sign out safely, what to do when the password changes, and how to reset access without touching catalogue data.',
    icon: 'security',
    keywords: [
      'account',
      'login',
      'sign in',
      'password',
      'security',
      'sign out',
      'session',
      'admin email',
      'reset',
      'locked out',
    ],
    intro:
      'This is a single-admin catalogue. Sign-in uses a password, and the account email and password are controlled by environment settings rather than by a user-management screen.',
    steps: [
      {
        title: 'Sign in',
        paragraphs: [
          'Open /admin/login and enter the admin password. There is no username field; the account is selected by ADMIN_EMAIL, which defaults to admin@awwalshop.com.',
          'The password must be at least 8 characters. A correct sign-in returns you to the admin page you originally requested.',
        ],
        href: '/admin/login',
        hrefLabel: 'Open sign-in',
      },
      {
        title: 'Understand the session',
        paragraphs: [
          'Admin sessions last up to seven days, so routine edits do not require the password every day. The session cookie is HTTP-only and becomes secure in production.',
          'Sign out immediately ends the session. Always sign out on a shared or public computer.',
        ],
      },
      {
        title: 'Change the password',
        paragraphs: [
          'The ADMIN_PASSWORD environment variable is authoritative. If it changes, sign in with the new value; the stored password hash is refreshed on a successful sign-in.',
          'To reset the stored hash without reseeding the catalogue, set ADMIN_PASSWORD and run npm run admin:password. The command updates the admin account and leaves products, categories and settings untouched.',
        ],
      },
      {
        title: 'If you cannot sign in',
        paragraphs: [
          'Check that you are using the current ADMIN_PASSWORD and the correct site URL. Passwords are case-sensitive and must be at least 8 characters.',
          'If the database is unavailable, the environment password can still grant access. If you are still locked out, ask the person who manages the deployment to confirm ADMIN_EMAIL and ADMIN_PASSWORD and run the password reset command.',
        ],
      },
      {
        title: 'Keep access safe',
        paragraphs: [
          'Do not reuse a personal password, and do not share the admin password in chat or email. Use a password manager and update the password if someone who had access leaves.',
        ],
      },
    ],
    tips: [
      'Signing out is the fastest way to protect the admin when you step away.',
      'Changing ADMIN_PASSWORD does not change any catalogue content.',
      'The login page never reveals whether the email or password was wrong — a failed attempt simply asks you to try again.',
    ],
    related: ['getting-started', 'troubleshooting'],
  },
  {
    slug: 'quality-checklist',
    title: 'Catalogue quality checklist',
    category: 'Help',
    summary:
      'A quick pre-publish check for names, prices, media, duplicates, categories and mobile presentation.',
    icon: 'quality',
    keywords: [
      'checklist',
      'quality',
      'duplicate',
      'missing',
      'review',
      'before publishing',
      'audit',
      'consistency',
      'images',
    ],
    intro:
      'Use this checklist before publishing a product or handing the catalogue to someone else. It catches the issues customers notice first.',
    steps: [
      {
        title: 'Check the basics',
        paragraphs: [
          'The product has a clear name, a sensible slug, a category and a regular price. If there is a discount, the discount price is lower than the regular price and still makes sense.',
          'Availability matches reality. If the piece is made to order, say so rather than marking it Available.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Review products',
      },
      {
        title: 'Check the media',
        paragraphs: [
          'There is at least one image, and the correct image is marked Primary. The catalogue card looks good at small size, and the product page gallery is in a useful order.',
          'Videos have a sensible poster image where possible. Broken external URLs are the most common cause of an empty gallery.',
        ],
        href: '/admin?tab=media',
        hrefLabel: 'Review media',
      },
      {
        title: 'Check the copy and options',
        paragraphs: [
          'The short description reads well on a card and the full description explains the piece. Variants use consistent names and values, and any price adjustments are intentional.',
          'Additional details such as Stone, Metal or Dimensions are accurate and consistently worded across similar products.',
        ],
      },
      {
        title: 'Check for duplicates',
        paragraphs: [
          'The Products list warns when two products share the same name and category. Use the duplicate banner to show only duplicates, then rename or merge them.',
          'The duplicate check is a helpful hint, not a hard block: the product form still offers Save anyway for genuinely separate pieces.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Check duplicates',
      },
      {
        title: 'Check visibility and merchandising',
        paragraphs: [
          'The product, its category and any collections are visible. Featured and New arrival flags are intentional rather than left on from an earlier edit.',
          'SEO title, description and share image are set if this is a hero piece or a campaign product.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Review settings',
      },
      {
        title: 'Check it on the storefront',
        paragraphs: [
          'Open View store, search for the product, open it, and test the WhatsApp button on desktop and phone widths. Confirm the message contains the right name, price, variant and quantity.',
        ],
        href: '/shop',
        hrefLabel: 'Open the storefront',
        external: true,
      },
    ],
    tips: [
      'Do the checklist before you publish, not after you announce the product.',
      'Consistency matters more than volume — matching image crops and description structure make the shop feel considered.',
      'If a product is not ready, leave it hidden rather than deleting it.',
    ],
    related: ['products', 'media', 'publishing-and-visibility', 'troubleshooting'],
  },
  {
    slug: 'troubleshooting',
    title: 'Common problems and quick fixes',
    category: 'Help',
    summary:
      'A product not showing, media not uploading, prices or WhatsApp messages looking wrong, or an edit that will not save — start here for the usual causes.',
    icon: 'help',
    keywords: [
      'troubleshoot',
      'problem',
      'fix',
      'not showing',
      'missing',
      'upload failed',
      'wrong price',
      'blank',
      'error',
      'cannot save',
      'stale',
    ],
    intro:
      'Most admin issues come down to a visibility switch, a missing save or a setting that needs checking. Work through the relevant item below.',
    steps: [
      {
        title: 'My product is not on the storefront',
        paragraphs: [
          'Check “Visible on site” is ticked and press Save. Then confirm its category is visible and that you refreshed the storefront tab. Draft products are intentionally hidden from customers.',
          'If the product belongs to a collection, check that the collection is visible too. Collections only display products that are themselves published.',
        ],
        href: '/admin?tab=products',
        hrefLabel: 'Go to products',
      },
      {
        title: 'My upload failed or the image is missing',
        paragraphs: [
          'Check the file size (10 MB for images, 100 MB for videos) and that it is a supported image or video type. If it still fails, paste a direct external image, MP4, YouTube or Vimeo URL instead.',
          'A broken external URL shows as an empty gallery item. Open the URL in a new tab to confirm it loads publicly.',
        ],
        href: '/admin?tab=media',
        hrefLabel: 'Go to media',
      },
      {
        title: 'A category or collection looks empty',
        paragraphs: [
          'Open the group and confirm it is visible. Then check that its products are published and actually assigned to that category or collection.',
          'For a category, remember that each product chooses the category — adding a product to a collection does not add it to a category.',
        ],
        href: '/admin?tab=categories',
        hrefLabel: 'Check categories',
      },
      {
        title: 'Prices or currency look wrong',
        paragraphs: [
          'Prices are stored as numbers and displayed with the currency symbol from Settings. If the symbol is wrong, update the currency and symbol there; if the amount is wrong, edit the product price and discount price.',
          'Changing the currency does not convert existing prices. Review the catalogue after a currency change.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Go to settings',
      },
      {
        title: 'The WhatsApp message is wrong',
        paragraphs: [
          'Open Settings and make sure the message still contains all five placeholders and that the number includes the country code. Save, then test again from a product page on the storefront.',
          'If the message is missing a variant, confirm the product actually has that variant saved.',
        ],
        href: '/admin?tab=settings',
        hrefLabel: 'Check WhatsApp settings',
      },
      {
        title: 'My edit will not save or the form closes',
        paragraphs: [
          'A duplicate warning can block the main save button until you choose Save anyway or Dismiss. Check the message above the form.',
          'Closing a form with unsaved edits asks “Discard unsaved changes?”. Choose Cancel to stay and press the save button. The Close button is disabled while a save or upload is in progress.',
        ],
      },
      {
        title: 'The storefront still shows the old information',
        paragraphs: [
          'Save the form, then refresh the storefront tab. A tab opened before the change can keep showing cached content. On mobile, pull down to refresh.',
          'If the change still does not appear, re-open the record in the admin and confirm the saved values are what you expect.',
        ],
        href: '/shop',
        hrefLabel: 'Refresh the storefront',
        external: true,
      },
      {
        title: 'I cannot sign in',
        paragraphs: [
          'Confirm you are using the current ADMIN_PASSWORD (case-sensitive, at least 8 characters) and the correct site URL. If the password was recently changed, ask the deployment owner to confirm it and run npm run admin:password if needed.',
        ],
        href: '/admin/login',
        hrefLabel: 'Go to sign-in',
      },
    ],
    tips: [
      'Always press Save on a form before navigating away — there is no autosave.',
      'If a button seems unresponsive, check whether a save or upload is already in progress.',
      'When in doubt, hide the record instead of deleting it while you investigate.',
    ],
    related: [
      'products',
      'media',
      'publishing-and-visibility',
      'settings',
      'whatsapp-ordering',
      'admin-account',
    ],
  },
]

export function getAdminGuide(slug?: string | null): AdminGuide | undefined {
  if (!slug) return undefined
  return adminGuides.find((guide) => guide.slug === slug)
}

/** Client-side search across titles, summaries, keywords, steps and tips. */
export function searchAdminGuides(guides: AdminGuide[], query: string): AdminGuide[] {
  const term = query.trim().toLowerCase()
  if (!term) return guides

  const terms = term.split(/\s+/).filter(Boolean)

  return guides.filter((guide) => {
    const haystack = [
      guide.title,
      guide.category,
      guide.summary,
      guide.intro,
      ...guide.keywords,
      ...guide.steps.flatMap((step) => [step.title, ...step.paragraphs]),
      ...(guide.tips ?? []),
    ]
      .join(' ')
      .toLowerCase()

    return terms.every((part) => haystack.includes(part))
  })
}
