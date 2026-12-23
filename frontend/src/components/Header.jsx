import React from 'react'
import { Database, Globe, Menu, RefreshCw, Search, Sparkles } from 'lucide-react'

const LANG_OPTIONS = [
  { code: 'en', label: 'EN' },
  { code: 'si', label: 'සිං' },
  { code: 'ta', label: 'தமிழ்' },
]

function formatAge(seconds, justNow) {
  if (!seconds || seconds < 10) return justNow
  if (seconds < 60) return `${seconds}s ago`
  const mins = Math.floor(seconds / 60)
  return `${mins}m ago`
}

export default function Header({
  t,
  lang,
  onChangeLang,
  search,
  onSearchChange,
  meta,
  isRefreshing,
  onRefresh,
  onOpenMobile,
}) {
  const isLive = meta?.source === 'live'

  return (
    <header className="sticky top-0 z-30 border-b border-sageLine bg-white/85 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: menu + title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="rounded-xl border border-sageLine bg-white p-2 text-forest-900 hover:bg-sageBg lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-lg font-bold text-ink sm:text-xl">{t.subtitle}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-sageText">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                  isLive
                    ? 'bg-emeraldBrand-50 text-emeraldBrand-600'
                    : 'bg-harvest-100 text-harvest-600'
                }`}
              >
                {isLive ? <Database className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                {isLive ? t.liveBadge : t.sampleBadge}
              </span>
              {meta && (
                <span>
                  {meta.cached ? `${t.cachedLabel} · ` : ''}
                  {formatAge(meta.age_seconds, t.justNow)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: search + language + refresh */}
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:flex-nowrap">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sageText" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-sageLine bg-sageBg py-2 pl-9 pr-3 text-sm text-ink placeholder:text-sageText/80 focus:border-emeraldBrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emeraldBrand-500/20"
            />
          </div>

          {/* Language Switcher */}
          <div className="flex items-center rounded-xl border border-sageLine bg-sageBg p-1">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-sageText" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => onChangeLang(opt.code)}
                className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
                  lang === opt.code
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-sageText hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isRefreshing ? t.refreshing : t.refresh}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
