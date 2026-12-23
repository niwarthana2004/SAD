import React, { useCallback, useEffect, useState } from 'react'
import { Info } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import StatCards from './components/StatCards.jsx'
import ChartsSection from './components/ChartsSection.jsx'
import SeasonsSection from './components/SeasonsSection.jsx'
import DataExplorer from './components/DataExplorer.jsx'
import DetailDrawer from './components/DetailDrawer.jsx'
import { ErrorBanner, LoadingSkeleton } from './components/States.jsx'
import { translations } from './i18n/translations.js'
import { fetchCrops, fetchSeasons, fetchSummary } from './services/api.js'

export default function App() {
  const [lang, setLang] = useState('en')
  const t = translations[lang] || translations.en

  const [activeSection, setActiveSection] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)

  const [summary, setSummary] = useState(null)
  const [crops, setCrops] = useState([])
  const [facets, setFacets] = useState({ categories: [], seasons: [] })
  const [seasons, setSeasons] = useState([])
  const [selectedCrop, setSelectedCrop] = useState(null)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [season, setSeason] = useState('All')
  const [sort, setSort] = useState('name_asc')

  const [loading, setLoading] = useState(true)
  const [cropsLoading, setCropsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadOverview = useCallback(async ({ refresh = false } = {}) => {
    try {
      const [summaryRes, seasonsRes] = await Promise.all([
        fetchSummary({ refresh }),
        fetchSeasons({ refresh }),
      ])
      setSummary(summaryRes)
      setSeasons(seasonsRes.data || [])
    } catch (err) {
      setError(err.message || 'An unexpected error occurred while fetching data.')
    }
  }, [])

  const loadCrops = useCallback(
    async ({ refresh = false, showSpinner = false } = {}) => {
      if (showSpinner) setCropsLoading(true)
      try {
        const cropsRes = await fetchCrops({ search, category, season, sort, refresh })
        setCrops(cropsRes.data || [])
        setFacets(cropsRes.facets || { categories: [], seasons: [] })
      } catch (err) {
        setError(err.message || 'An unexpected error occurred while fetching crops.')
      } finally {
        setCropsLoading(false)
      }
    },
    [search, category, season, sort]
  )

  const loadAll = useCallback(
    async ({ refresh = false } = {}) => {
      if (refresh) {
        setIsRefreshing(true)
      } else {
        setLoading(true)
      }
      setError('')
      await Promise.all([loadOverview({ refresh }), loadCrops({ refresh })])
      setLoading(false)
      setIsRefreshing(false)
    },
    [loadOverview, loadCrops]
  )

  // Initial overview fetch (only once on mount)
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    loadOverview({ refresh: false }).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [loadOverview])

  // Fetch crops independently when search/filter/sort changes (debounced for search)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCrops({ refresh: false, showSpinner: true })
    }, search ? 250 : 0)
    return () => clearTimeout(timer)
  }, [loadCrops, search])

  const handleNavigate = (sectionId) => {
    setActiveSection(sectionId)
    if (sectionId === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const el = document.getElementById(sectionId)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleClearFilters = () => {
    setSearch('')
    setCategory('All')
    setSeason('All')
    setSort('name_asc')
  }

  const notice = summary?.meta?.notice

  return (
    <div className="flex min-h-screen bg-sageBg text-ink">
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        t={t}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          t={t}
          lang={lang}
          onChangeLang={setLang}
          search={search}
          onSearchChange={setSearch}
          meta={summary?.meta}
          isRefreshing={isRefreshing}
          onRefresh={() => loadAll({ refresh: true })}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {error && (
            <ErrorBanner
              title={t.errorTitle}
              message={error}
              onRetry={() => loadAll({ refresh: true })}
              retryLabel={t.retry}
            />
          )}

          {!error && notice && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-harvest-400/40 bg-harvest-100/60 px-4 py-3 text-xs text-ink">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-harvest-600" />
              <p className="leading-relaxed">{notice}</p>
            </div>
          )}

          {loading && !summary ? (
            <LoadingSkeleton message={t.loadingText} />
          ) : (
            summary && (
              <>
                <StatCards kpis={summary.kpis} t={t} />
                <ChartsSection charts={summary.charts} t={t} />
                <DataExplorer
                  crops={crops}
                  facets={facets}
                  category={category}
                  onCategoryChange={setCategory}
                  season={season}
                  onSeasonChange={setSeason}
                  sort={sort}
                  onSortChange={setSort}
                  onClearFilters={handleClearFilters}
                  onSelectCrop={setSelectedCrop}
                  isLoading={cropsLoading}
                  t={t}
                />
                <SeasonsSection seasons={seasons} t={t} />
              </>
            )
          )}
        </main>

        <footer className="border-t border-sageLine bg-white/80 px-4 py-4 text-center text-xs text-sageText sm:px-6">
          <p className="font-medium text-forest-900">{t.sourceAttribution}</p>
          <p className="mt-0.5 text-[11px]">
            CA II: Agricultural Information System · Built with Python FastAPI &amp; React
          </p>
        </footer>
      </div>

      <DetailDrawer crop={selectedCrop} onClose={() => setSelectedCrop(null)} t={t} />
    </div>
  )
}
