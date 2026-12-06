'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { BookOpen, LogOut, Store } from 'lucide-react'
import { Toaster } from 'sonner'
import Logo from '@/components/brand/Logo'

interface AdminLayoutClientProps {
  children: React.ReactNode
  user?: {
    name?: string | null
    email?: string | null
    role?: string | null
  }
}

export default function AdminLayoutClient({
  children,
}: AdminLayoutClientProps) {
  return (
    <div className="aw-page-shell aw-admin-shell">
      <header className="aw-admin-header">
        <div className="aw-admin-container aw-admin-header-inner">
          <div className="aw-admin-brand">
            <Logo href="/admin" variant="dark" compact />
            <span className="aw-admin-brand-badge">Admin</span>
          </div>

          <div className="aw-admin-header-actions">
            <Link
              href="/admin?tab=guide"
              className="aw-admin-header-link aw-admin-guide-link"
              aria-label="Open the admin guide"
            >
              <BookOpen size={15} strokeWidth={1.8} />
              <span>Guide</span>
            </Link>

            <Link
              href="/shop"
              target="_blank"
              rel="noopener noreferrer"
              className="aw-admin-header-link"
              aria-label="View storefront"
            >
              <Store size={15} strokeWidth={1.8} />
              <span>View store</span>
            </Link>

            <span className="aw-admin-header-divider" aria-hidden="true" />

            <button
              type="button"
              onClick={() => signOut({ redirectTo: '/admin/login' })}
              className="aw-admin-header-link aw-admin-signout"
              aria-label="Sign out"
            >
              <LogOut size={15} strokeWidth={1.8} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="aw-admin-page">
        <div className="aw-admin-container">{children}</div>
      </main>

      <Toaster richColors position="top-right" />
    </div>
  )
}
