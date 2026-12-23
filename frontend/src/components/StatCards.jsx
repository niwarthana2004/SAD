import React from 'react'
import { CalendarDays, Layers, Map, Sprout } from 'lucide-react'

function formatNumber(val) {
  return new Intl.NumberFormat('en-US').format(Math.round(val || 0))
}

export default function StatCards({ kpis, t }) {
  const isProvinceTotal = kpis?.extent_label_mode === 'paddy_province_total'

  const cards = [
    {
      label: t.kpiTotalCrops,
      value: formatNumber(kpis?.total_crops),
      hint: t.kpiCropsHint,
      icon: Sprout,
      accent: 'from-emeraldBrand-500 to-emerald-600',
      tint: 'bg-emeraldBrand-50 text-emeraldBrand-600',
    },
    {
      label: t.kpiCategories,
      value: formatNumber(kpis?.categories_tracked),
      hint: t.kpiCategoriesHint,
      icon: Layers,
      accent: 'from-forest-900 to-forest-700',
      tint: 'bg-emerald-50 text-forest-900',
    },
    {
      label: t.kpiActiveSeason,
      value: kpis?.active_season_name || '—',
      hint: `${kpis?.active_season_progress ?? 0}% ${t.kpiProgressSuffix}`,
      icon: CalendarDays,
      accent: 'from-harvest-500 to-harvest-600',
      tint: 'bg-harvest-100 text-harvest-600',
    },
    {
      label: isProvinceTotal ? t.kpiExtentProvince : t.kpiTargetExtent,
      value: `${formatNumber(kpis?.total_target_extent_ha)} ha`,
      hint: isProvinceTotal ? t.kpiExtentHintProvince : t.kpiExtentHintTarget,
      icon: Map,
      accent: 'from-teal-600 to-emerald-600',
      tint: 'bg-teal-50 text-teal-700',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="group relative overflow-hidden rounded-2xl border border-sageLine bg-white p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-soft"
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent} opacity-90`}
            />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium uppercase tracking-wider text-sageText">
                  {card.label}
                </p>
                <p className="mt-2 truncate font-display text-2xl font-bold tracking-tight text-ink">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-sageText">{card.hint}</p>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}
