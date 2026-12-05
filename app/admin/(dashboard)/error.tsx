'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react'

export default function AdminDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[admin]', error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="surface w-full max-w-lg p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#faf3e4] text-[#a7823d]">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-heading text-2xl text-espresso">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-taupe">
          This screen could not load. It may be a temporary connection issue — try
          again, or head back to the dashboard.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[10px] text-taupe/70">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-primary btn-sm">
            <RotateCcw size={14} />
            Try again
          </button>
          <Link href="/admin" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
