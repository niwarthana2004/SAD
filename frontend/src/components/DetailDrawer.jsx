import React, { useEffect } from 'react'
import {
  CalendarDays,
  Clock,
  FlaskConical,
  Layers,
  MapPin,
  Sprout,
  Thermometer,
  X,
} from 'lucide-react'

function fmt(val) {
  return new Intl.NumberFormat('en-US').format(val || 0)
}

export default function DetailDrawer({ crop, onClose, t }) {
  useEffect(() => {
    if (!crop) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [crop, onClose])

  if (!crop) return null

  const specs = [
    { label: t.colCategory, value: crop.category, icon: Sprout },
    { label: t.colSeason, value: crop.crop_type || crop.season, icon: CalendarDays },
    { label: t.detailFamily, value: crop.family || '—', icon: FlaskConical },
    {
      label: t.detailSoil,
      value: crop.soil_type && crop.soil_type !== '—' ? crop.soil_type : crop.agro_zone || '—',
      icon: MapPin,
    },
    {
      label: t.detailWater,
      value: crop.optimum_temp && crop.optimum_temp !== '—' ? crop.optimum_temp : crop.water_need || '—',
      icon: Thermometer,
    },
    {
      label: t.detailNursery,
      value:
        crop.nursery_period && crop.nursery_period !== '—'
          ? crop.nursery_period
          : crop.duration_days
          ? `${crop.duration_days} ${t.daysUnit}`
          : '—',
      icon: Clock,
    },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-forest-950/45 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={crop.name}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-sageLine bg-forest-900 px-6 py-5 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-harvest-400">
              {t.detailCode}: {crop.id}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold">{crop.name}</h3>
            {(crop.scientific_name || crop.local_name) && (
              <p className="mt-0.5 text-sm italic text-emerald-100/80">
                {crop.scientific_name || crop.local_name}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-emerald-100/80 hover:bg-white/10 hover:text-white"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-3">
            {specs.map((spec) => {
              const Icon = spec.icon
              return (
                <div key={spec.label} className="rounded-xl border border-sageLine bg-sageBg/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-sageText">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-emeraldBrand-600" />
                    <span className="truncate">{spec.label}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink">{spec.value}</p>
                </div>
              )
            })}
          </div>

          {crop.harvesting && crop.harvesting !== '—' && (
            <div className="rounded-xl border border-sageLine bg-emeraldBrand-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-900">
                <Layers className="h-3.5 w-3.5" />
                <span>{t.detailHarvesting}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-forest-900">{crop.harvesting}</p>
            </div>
          )}

          {crop.target_extent_ha > 0 && (
            <div className="rounded-xl border border-sageLine bg-emeraldBrand-50/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-900">
                {t.colExtent}
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-forest-900">
                {fmt(crop.target_extent_ha)} ha
              </p>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sageText">
              {t.detailNotes}
            </h4>
            <p className="mt-2 rounded-xl border border-sageLine bg-white p-4 text-sm leading-relaxed text-ink">
              {crop.notes || 'No additional agronomic notes provided.'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-sageLine bg-sageBg px-6 py-4">
          <p className="text-[11px] text-sageText">{t.sourceAttribution}</p>
          <button
            onClick={onClose}
            className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  )
}
