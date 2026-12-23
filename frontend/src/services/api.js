const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

async function request(path) {
  const url = `${API_BASE}${path}`
  let response
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
  } catch {
    throw new Error(
      'Unable to connect to the backend server. Please make sure the Python FastAPI server is running on port 8000.'
    )
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const detail = data?.detail || `Server responded with status ${response.status}.`
    throw new Error(detail)
  }

  return data
}

export async function fetchSummary({ refresh = false } = {}) {
  const qs = refresh ? '?refresh=true' : ''
  return request(`/api/summary${qs}`)
}

export async function fetchCrops({ search = '', category = 'All', season = 'All', sort = 'name_asc', refresh = false } = {}) {
  const params = new URLSearchParams()
  if (search.trim()) params.set('search', search.trim())
  if (category && category !== 'All') params.set('category', category)
  if (season && season !== 'All') params.set('season', season)
  if (sort) params.set('sort', sort)
  if (refresh) params.set('refresh', 'true')
  const qs = params.toString()
  return request(`/api/crops${qs ? `?${qs}` : ''}`)
}

export async function fetchSeasons({ refresh = false } = {}) {
  const qs = refresh ? '?refresh=true' : ''
  return request(`/api/seasons${qs}`)
}
