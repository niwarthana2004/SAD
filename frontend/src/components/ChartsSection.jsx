import React from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const PIE_COLORS = ['#0F3D2E', '#10B981', '#F59E0B', '#64748B', '#0D9488']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-sageLine bg-white px-3.5 py-2.5 text-xs shadow-soft">
      {label && <p className="mb-1 font-semibold text-ink">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="flex items-center gap-2 text-sageText">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill }}
          />
          <span className="font-medium text-ink">{entry.name}:</span>
          <span>{new Intl.NumberFormat('en-US').format(Math.round(entry.value || 0))}</span>
        </p>
      ))}
    </div>
  )
}

export default function ChartsSection({ charts, t }) {
  const byCategory = charts?.by_category || []
  const bySeason = charts?.by_season || []
  const regionalData = charts?.district_production || []
  const isCropTypeMode = charts?.breakdown_mode === 'crop_type'
  const isProvinceMode = charts?.regional_mode === 'province_total'
  const regionalYear = charts?.regional_year

  return (
    <section id="analytics" className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Crops by Category */}
      <div className="rounded-2xl border border-sageLine bg-white p-5 shadow-card xl:col-span-5">
        <h3 className="font-display text-base font-bold text-ink">{t.chartCategoryTitle}</h3>
        <p className="mt-0.5 text-xs text-sageText">{t.chartCategorySub}</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} margin={{ top: 8, right: 8, left: -18, bottom: 28 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE5" vertical={false} />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: '#5A7065' }}
                angle={-24}
                textAnchor="end"
                interval={0}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A7065' }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(16,185,129,0.08)' }} />
              <Bar dataKey="count" name="Crops" radius={[8, 8, 0, 0]}>
                {byCategory.map((_, i) => (
                  <Cell key={i} fill={i % 2 === 0 ? '#10B981' : '#0F3D2E'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Crop Type / Seasonal Coverage Donut */}
      <div className="rounded-2xl border border-sageLine bg-white p-5 shadow-card xl:col-span-3">
        <h3 className="font-display text-base font-bold text-ink">
          {isCropTypeMode ? t.chartCropTypeTitle : t.chartSeasonTitle}
        </h3>
        <p className="mt-0.5 text-xs text-sageText">
          {isCropTypeMode ? t.chartCropTypeSub : t.chartSeasonSub}
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={bySeason}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
              >
                {bySeason.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Province / District Cultivation Chart */}
      <div className="rounded-2xl border border-sageLine bg-white p-5 shadow-card xl:col-span-4">
        <h3 className="font-display text-base font-bold text-ink">
          {isProvinceMode ? `${t.chartProvinceTitle}${regionalYear ? ` · ${regionalYear}` : ''}` : t.chartDistrictTitle}
        </h3>
        <p className="mt-0.5 text-xs text-sageText">
          {isProvinceMode ? t.chartProvinceSub : t.chartDistrictSub}
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {isProvinceMode ? (
              <BarChart data={regionalData} margin={{ top: 8, right: 8, left: -4, bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE5" vertical={false} />
                <XAxis
                  dataKey="region"
                  tick={{ fontSize: 10, fill: '#5A7065' }}
                  angle={-26}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#5A7065' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(16,185,129,0.08)' }} />
                <Bar dataKey="total_ha" name="Cultivated (ha)" radius={[6, 6, 0, 0]}>
                  {regionalData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#0F3D2E' : i < 3 ? '#10B981' : '#F59E0B'} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={regionalData} margin={{ top: 8, right: 8, left: -6, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE5" vertical={false} />
                <XAxis
                  dataKey="region"
                  tick={{ fontSize: 10, fill: '#5A7065' }}
                  angle={-22}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#5A7065' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(245,158,11,0.08)' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                <Bar dataKey="maha_mt" name="Maha (MT)" fill="#0F3D2E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="yala_mt" name="Yala (MT)" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}
