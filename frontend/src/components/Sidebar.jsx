import React from 'react'
import { BarChart3, CalendarRange, LayoutDashboard, Leaf, Sprout, X } from 'lucide-react'

const navItems = [
  { id: 'overview', icon: LayoutDashboard, labelKey: 'navOverview' },
  { id: 'analytics', icon: BarChart3, labelKey: 'navCharts' },
  { id: 'crops', icon: Sprout, labelKey: 'navCrops' },
  { id: 'seasons', icon: CalendarRange, labelKey: 'navSeasons' },
]

export default function Sidebar({ activeSection, onNavigate, t, mobileOpen, onCloseMobile }) {
  const handleSelect = (id) => {
    onNavigate(id)
    onCloseMobile()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-forest-950/50 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-forest-900 text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emeraldBrand-500 to-emerald-400 text-forest-950 shadow-lg">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight">{t.brand}</h1>
              <p className="text-[11px] text-emerald-100/70">Sri Lanka DOA</p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeSection === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? 'bg-emeraldBrand-500 text-forest-950 shadow-md'
                    : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{t[item.labelKey]}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom attribution card */}
        <div className="m-4 rounded-2xl border border-white/10 bg-forest-800/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-harvest-400">
            {t.officialPortal}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/80">
            {t.sourceAttribution}
          </p>
          <p className="mt-1 text-[11px] text-emerald-200/60">apiweb.doa.gov.lk</p>
        </div>
      </aside>
    </>
  )
}
