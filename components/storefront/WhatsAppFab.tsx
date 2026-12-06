'use client'

import { MessageCircle } from 'lucide-react'

export default function WhatsAppFab({ whatsappNumber }: { whatsappNumber: string }) {
  const href = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Hello Awwalshop, I would like to make an enquiry.'
  )}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-20 right-5 z-50 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#25D366]/40 bg-[#25D366] text-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1fb85a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
    >
      <MessageCircle size={20} />
    </a>
  )
}
