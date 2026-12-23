import React, { useState } from 'react'
import { ChevronDown, ChevronUp, CloudRain, Sun } from 'lucide-react'

function fmt(val) {
  return new Intl.NumberFormat('en-US').format(val || 0)
}

export default function SeasonsSection({ seasons, t }) {
  const [expanded, setExpanded] = useState(false)
  const INITIAL_COUNT = 6
  const visibleSeasons = expanded ? seasons : seasons.slice(0, INITIAL_COUNT)
  const hasMore = seasons.length > INITIAL_COUNT

  return (
    <section id="seasons" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">{t.seasonsTitle}</h3>
          <p className="text-xs text-sageText">
            {t.seasonsSub} · <span className="font-semibold text-forest-900">{seasons.length}</span>{' '}
            {t.seasonsUnit}
          </p>
        </div>

        {hasMore && (
          <button
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sageLine bg-white px-3.5 py-2 text-xs font-semibold text-forest-900 shadow-card transition hover:bg-sageBg"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                {t.showLess}
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                {t.showMore} ({seasons.length})
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleSeasons.map((season) => {
          const isMaha = season.type?.toLowerCase().includes('maha')
          const inProgress = season.status?.toLowerCase() === 'in progress'
          const hasExtent = Number(season.target_extent_ha || 0) > 0
          return (
            <div
              key={season.id}
              className="rounded-2xl border border-sageLine bg-white p-5 shadow-card transition hover:shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isMaha ? 'bg-forest-900 text-emerald-300' : 'bg-harvest-100 text-harvest-600'
                    }`}
                  >
                    {isMaha ? <CloudRain className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-base font-bold text-ink">
                      {season.name}
                    </h4>
                    <p className="text-xs text-sageText">{season.period || season.monsoon}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    inProgress
                      ? 'bg-emeraldBrand-50 text-emeraldBrand-600'
                      : 'bg-sageBg text-sageText'
                  }`}
                >
                  {season.status}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sageText">
                    {hasExtent ? t.seasonProgressLabel : t.seasonCalendarLabel}
                  </span>
                  <span className="font-semibold text-ink">{season.progress_pct}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-sageBg">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isMaha ? 'bg-emeraldBrand-500' : 'bg-harvest-500'
                    }`}
                    style={{ width: `${Math.min(100, season.progress_pct || 0)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-sageText">
                  {hasExtent
                    ? `${fmt(season.cultivated_extent_ha)} ha / ${fmt(season.target_extent_ha)} ha`
                    : season.monsoon || season.id}
                </p>
              </div>

              {season.primary_crops?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {season.primary_crops.map((crop) => (
                    <span
                      key={crop}
                      className="rounded-lg bg-sageBg px-2 py-1 text-[11px] font-medium text-forest-900"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
