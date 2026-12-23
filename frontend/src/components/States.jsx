import React from 'react'
import { AlertTriangle, RefreshCw, SearchX } from 'lucide-react'

export function LoadingSkeleton({ message }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl border border-sageLine bg-white px-5 py-4 text-sm font-medium text-forest-900 shadow-card">
        <span className="h-3 w-3 animate-ping rounded-full bg-emeraldBrand-500" />
        <span>{message}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl border border-sageLine shimmer" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="h-80 rounded-2xl border border-sageLine shimmer xl:col-span-5" />
        <div className="h-80 rounded-2xl border border-sageLine shimmer xl:col-span-3" />
        <div className="h-80 rounded-2xl border border-sageLine shimmer xl:col-span-4" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-44 rounded-2xl border border-sageLine shimmer" />
        ))}
      </div>
    </div>
  )
}

export function ErrorBanner({ title, message, onRetry, retryLabel }) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/90 p-5 text-red-900 shadow-sm sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-red-100 p-2 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-red-700">{message}</p>
        </div>
      </div>
      <button
        onClick={onRetry}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        {retryLabel}
      </button>
    </div>
  )
}

export function EmptyState({ t, onClear }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sageLine bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sageBg text-sageText">
        <SearchX className="h-6 w-6" />
      </div>
      <h4 className="mt-4 font-display text-base font-bold text-ink">{t.emptyTitle}</h4>
      <p className="mt-1 max-w-sm text-xs text-sageText">{t.emptySub}</p>
      <button
        onClick={onClear}
        className="mt-4 rounded-xl border border-sageLine bg-sageBg px-4 py-2 text-xs font-semibold text-forest-900 transition hover:bg-emeraldBrand-50"
      >
        {t.clearFilters}
      </button>
    </div>
  )
}
