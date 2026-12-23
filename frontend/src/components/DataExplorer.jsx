import React, { useState } from 'react'
import { ArrowUpDown, LayoutGrid, List, Loader2, Sprout, Thermometer } from 'lucide-react'
import { EmptyState } from './States.jsx'

function fmt(val) {
  return new Intl.NumberFormat('en-US').format(val || 0)
}

export default function DataExplorer({
  crops,
  facets,
  category,
  onCategoryChange,
  season,
  onSeasonChange,
  sort,
  onSortChange,
  onClearFilters,
  onSelectCrop,
  isLoading,
  t,
}) {
  const [viewMode, setViewMode] = useState('grid')
  const categories = ['All', ...(facets?.categories || [])]
  const seasons = ['All', ...(facets?.seasons?.length ? facets.seasons : ['Maha', 'Yala'])]

  return (
    <section id="crops" className="space-y-4">
      {/* Header + Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-sageLine bg-white p-5 shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">{t.explorerTitle}</h3>
          <p className="flex items-center gap-2 text-xs text-sageText">
            <span>
              {t.explorerSub} · <span className="font-semibold text-forest-900">{crops.length}</span>{' '}
              {t.resultsLabel}
            </span>
            {isLoading && (
              <span className="inline-flex items-center gap-1 text-emeraldBrand-600">
                <Loader2 className="h-3 w-3 animate-spin" />
                {t.filteringText}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label={t.colCategory}
            className="rounded-xl border border-sageLine bg-sageBg px-3 py-2 text-xs font-medium text-ink focus:border-emeraldBrand-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? t.allCategories : cat}
              </option>
            ))}
          </select>

          {/* Crop Type / Season Filter */}
          <select
            value={season}
            onChange={(e) => onSeasonChange(e.target.value)}
            aria-label={t.colSeason}
            className="rounded-xl border border-sageLine bg-sageBg px-3 py-2 text-xs font-medium text-ink focus:border-emeraldBrand-500 focus:outline-none"
          >
            {seasons.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? t.allSeasons : s}
              </option>
            ))}
          </select>

          {/* Sort */}
          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-sageText" />
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort crops"
              className="rounded-xl border border-sageLine bg-sageBg py-2 pl-8 pr-3 text-xs font-medium text-ink focus:border-emeraldBrand-500 focus:outline-none"
            >
              <option value="name_asc">{t.sortNameAsc}</option>
              <option value="name_desc">{t.sortNameDesc}</option>
              <option value="category_asc">{t.sortCategoryAsc}</option>
              <option value="id_asc">{t.sortIdAsc}</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center rounded-xl border border-sageLine bg-sageBg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === 'grid' ? 'bg-white text-forest-900 shadow-sm' : 'text-sageText'
              }`}
              title={t.viewGrid}
              aria-label={t.viewGrid}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === 'table' ? 'bg-white text-forest-900 shadow-sm' : 'text-sageText'
              }`}
              title={t.viewTable}
              aria-label={t.viewTable}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {crops.length === 0 ? (
        <EmptyState t={t} onClear={onClearFilters} />
      ) : viewMode === 'grid' ? (
        <div
          className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
            isLoading ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {crops.map((crop) => {
            const highlighted =
              crop.status?.toLowerCase() === 'watchlist' ||
              crop.status?.toLowerCase() === 'plantation'
            return (
              <button
                key={crop.id}
                onClick={() => onSelectCrop(crop)}
                className="group flex flex-col justify-between rounded-2xl border border-sageLine bg-white p-5 text-left shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-emeraldBrand-500/50 hover:shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emeraldBrand-50 px-2.5 py-0.5 text-[11px] font-semibold text-emeraldBrand-600">
                      <Sprout className="h-3 w-3" />
                      {crop.category}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        highlighted
                          ? 'bg-harvest-100 text-harvest-600'
                          : 'bg-sageBg text-forest-900'
                      }`}
                    >
                      {crop.status}
                    </span>
                  </div>

                  <h4 className="mt-3 font-display text-base font-bold text-ink group-hover:text-forest-900">
                    {crop.name}
                  </h4>
                  {(crop.scientific_name || crop.local_name) && (
                    <p className="mt-0.5 text-xs italic text-sageText">
                      {crop.scientific_name || crop.local_name}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-sageText">
                    {crop.notes}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sageLine pt-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-sageText">{t.colSeason}</p>
                    <p className="mt-0.5 truncate font-semibold text-ink">
                      {crop.crop_type || crop.season}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-sageText">
                      {crop.yield_mt_ha ? t.colYield : t.detailFamily}
                    </p>
                    <p className="mt-0.5 truncate font-semibold text-ink">
                      {crop.yield_mt_ha ? `${crop.yield_mt_ha} MT/ha` : crop.family || '—'}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-sageText">{t.detailWater}</p>
                    <p className="mt-0.5 flex items-center gap-1 truncate font-semibold text-ink">
                      <Thermometer className="h-3 w-3 shrink-0 text-emeraldBrand-500" />
                      <span className="truncate">{crop.optimum_temp && crop.optimum_temp !== '—' ? crop.optimum_temp : crop.water_need}</span>
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sageLine bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sageLine bg-sageBg/70 text-[11px] font-semibold uppercase tracking-wider text-sageText">
                  <th className="px-5 py-3.5">{t.colCrop}</th>
                  <th className="px-4 py-3.5">{t.colCategory}</th>
                  <th className="px-4 py-3.5">{t.colSeason}</th>
                  <th className="px-4 py-3.5">{t.colZone}</th>
                  <th className="px-4 py-3.5">{t.colDuration}</th>
                  <th className="px-4 py-3.5">{t.colYield}</th>
                  <th className="px-4 py-3.5">{t.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sageLine">
                {crops.map((crop) => (
                  <tr
                    key={crop.id}
                    onClick={() => onSelectCrop(crop)}
                    className="cursor-pointer transition hover:bg-emeraldBrand-50/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{crop.name}</p>
                      {(crop.scientific_name || crop.local_name) && (
                        <p className="text-[11px] italic text-sageText">
                          {crop.scientific_name || crop.local_name}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-sageText">{crop.category}</td>
                    <td className="px-4 py-3.5 text-xs text-ink">{crop.crop_type || crop.season}</td>
                    <td className="px-4 py-3.5 text-xs text-sageText">
                      {crop.soil_type && crop.soil_type !== '—' ? crop.soil_type : crop.agro_zone}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink">
                      {crop.optimum_temp && crop.optimum_temp !== '—'
                        ? crop.optimum_temp
                        : crop.duration_days
                        ? `${crop.duration_days} ${t.daysUnit}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-ink">
                      {crop.yield_mt_ha
                        ? `${crop.yield_mt_ha} MT/ha`
                        : crop.target_extent_ha
                        ? `${fmt(crop.target_extent_ha)} ha`
                        : crop.family || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          crop.status?.toLowerCase() === 'watchlist' ||
                          crop.status?.toLowerCase() === 'plantation'
                            ? 'bg-harvest-100 text-harvest-600'
                            : 'bg-emeraldBrand-50 text-emeraldBrand-600'
                        }`}
                      >
                        {crop.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
