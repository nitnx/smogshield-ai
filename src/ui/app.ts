import { buildFallbackHourly, buildHourlyPoints, generateAdvisory, INDIAN_CITIES, PROFILE_LABELS } from '../core/advisor'
import type { AirQualityAdvisory, HouseholdProfile, HourlyAqiPoint } from '../core/types'

interface AppState {
  cityId: string
  profile: HouseholdProfile
  selectedSwaps: string[]
  advisory: AirQualityAdvisory | null
  loading: boolean
}

function escapeHtml(txt: string): string {
  return txt
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function renderPm25Svg(hourly: HourlyAqiPoint[]): string {
  const w = 600
  const h = 210
  const padL = 40
  const padR = 14
  const padT = 16
  const padB = 30
  const pw = w - padL - padR
  const ph = h - padT - padB
  const maxVal = Math.max(80, ...hourly.map(p => p.pm25))

  const xAt = (i: number) => padL + (i / Math.max(1, hourly.length - 1)) * pw
  const yAt = (v: number) => padT + ph - (v / maxVal) * ph
  const path = hourly
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.pm25).toFixed(1)}`)
    .join(' ')

  const ticks = [0, 6, 12, 18, 23]
    .filter(i => i < hourly.length)
    .map(
      i =>
        `<text x="${xAt(i).toFixed(1)}" y="${h - 8}" fill="#94a3b8" font-size="10.5" text-anchor="middle">${escapeHtml(hourly[i].hourLabel)}</text>`,
    )
    .join('')

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="24-hour PM2.5 forecast curve">
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="rgba(148,163,184,0.28)" />
      <line x1="${padL}" y1="${padT + ph}" x2="${w - padR}" y2="${padT + ph}" stroke="rgba(148,163,184,0.28)" />
      <path d="${path}" fill="none" stroke="#fb7185" stroke-width="2.8" />
      <text x="${padL + 4}" y="${padT + 12}" fill="#fb7185" font-size="10.5">${Math.round(maxVal)} ug/m3</text>
      ${ticks}
    </svg>
  `
}

export function mountSmogShieldApp(root: HTMLElement): void {
  const state: AppState = {
    cityId: 'delhi',
    profile: 'family_kids',
    selectedSwaps: ['metro-commute', 'diy-corsirosenthal'],
    advisory: null,
    loading: false,
  }

  async function fetchCityAdvisory(): Promise<void> {
    state.loading = true
    render()
    const city = INDIAN_CITIES.find(c => c.id === state.cityId) ?? INDIAN_CITIES[0]
    let loadedViaApi = false
    try {
      const url = `/api/advisory?city=${encodeURIComponent(state.cityId)}&profile=${encodeURIComponent(state.profile)}&swaps=${encodeURIComponent(state.selectedSwaps.join(','))}`
      const resp = await fetch(url)
      if (resp.ok && (resp.headers.get('content-type') ?? '').includes('application/json')) {
        state.advisory = (await resp.json()) as AirQualityAdvisory
        loadedViaApi = true
      }
    } catch {
      // fall through to direct Open-Meteo browser fetch on static hosting
    }

    if (!loadedViaApi) {
      let hourly: HourlyAqiPoint[] | null = null
      let live = false
      try {
        const omUrl =
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}` +
          `&hourly=pm10,pm2_5,nitrogen_dioxide,european_aqi&forecast_days=1&timezone=Asia%2FKolkata`
        const omResp = await fetch(omUrl)
        if (omResp.ok) {
          const json = (await omResp.json()) as {
            hourly?: { time?: string[]; pm2_5?: number[]; pm10?: number[]; nitrogen_dioxide?: number[]; european_aqi?: number[] }
          }
          if (json.hourly?.time?.length) {
            live = true
            hourly = buildHourlyPoints(
              json.hourly.time,
              json.hourly.pm2_5 ?? [],
              json.hourly.pm10 ?? [],
              json.hourly.nitrogen_dioxide ?? [],
              json.hourly.european_aqi ?? [],
            )
          }
        }
      } catch {
        // fall back to seasonal winter profile
      }
      state.advisory = generateAdvisory(city, hourly ?? buildFallbackHourly(city), state.profile, state.selectedSwaps, live)
    }

    state.loading = false
    render()
  }

  function recomputeLocal(): void {
    if (!state.advisory) return
    const city = INDIAN_CITIES.find(c => c.id === state.cityId) ?? state.advisory.city
    state.advisory = generateAdvisory(
      city,
      state.advisory.hourly,
      state.profile,
      state.selectedSwaps,
      state.advisory.live,
    )
    render()
  }

  function render(): void {
    const adv = state.advisory
    const sevColor =
      adv?.severity === 'Hazardous' || adv?.severity === 'Severe'
        ? '#fb7185'
        : adv?.severity === 'Poor'
          ? '#fbbf24'
          : '#34d399'

    root.innerHTML = `
      <div class="ss-shell">
        <header class="ss-header">
          <div class="ss-brand">
            <div class="ss-logo">SS</div>
            <div>
              <h1>SmogShield AI</h1>
              <p>Urban Air Quality Copilot · Low-Emission Daily Routines &amp; Indoor Clean-Air Hacks</p>
            </div>
          </div>
          <div class="ss-controls">
            <select id="city-select" class="ss-select" aria-label="Select city">
              ${INDIAN_CITIES.map(
                c => `<option value="${c.id}" ${c.id === state.cityId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`,
              ).join('')}
            </select>
            <select id="profile-select" class="ss-select" aria-label="Select household profile">
              ${(Object.keys(PROFILE_LABELS) as HouseholdProfile[]).map(
                p => `<option value="${p}" ${p === state.profile ? 'selected' : ''}>${escapeHtml(PROFILE_LABELS[p])}</option>`,
              ).join('')}
            </select>
            <button id="btn-sync" class="ss-btn" type="button" ${state.loading ? 'disabled' : ''}>
              ${state.loading ? 'Syncing...' : 'Refresh AQI'}
            </button>
          </div>
        </header>

        <section class="ss-kpis">
          <div class="ss-kpi">
            <div class="ss-kpi-label">Current PM2.5 / AQI</div>
            <div class="ss-kpi-val" style="color:${sevColor}">${adv ? `${adv.current.pm25} ug · AQI ${adv.current.aqi}` : '--'}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Severity &amp; Cig Equiv</div>
            <div class="ss-kpi-val" style="color:var(--amber)">${adv ? `${adv.severity} · ${adv.current.cigarettesEquivalentPerDay}/day` : '--'}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Best Ventilation Window</div>
            <div class="ss-kpi-val" style="color:var(--emerald);font-size:19px">${adv ? escapeHtml(adv.cleanestVentilationWindow) : '--'}</div>
          </div>
          <div class="ss-kpi">
            <div class="ss-kpi-label">Worst Smog Peak</div>
            <div class="ss-kpi-val" style="color:var(--rose);font-size:19px">${adv ? escapeHtml(adv.worstSmogPeak) : '--'}</div>
          </div>
        </section>

        <div class="ss-narrative">
          <strong>AI SmogShield Copilot:</strong> ${escapeHtml(adv?.aiNarrative ?? 'Loading live Open-Meteo urban air-quality data...')}
        </div>

        <div class="ss-grid">
          <section class="ss-card">
            <h2>
              <span>24-Hour PM2.5 Inversion Curve &amp; Home Protocol</span>
              <span style="font-size:12px;color:${adv?.live ? '#34d399' : '#94a3b8'}">${adv?.live ? '● Live Open-Meteo AQI' : 'Offline Forecast'}</span>
            </h2>
            ${adv ? renderPm25Svg(adv.hourly) : '<p>Loading...</p>'}
            <div style="margin-top:12px">
              ${adv ? adv.indoorProtocol.map(p => `<div class="ss-proto-item">${escapeHtml(p)}</div>`).join('') : ''}
            </div>
          </section>

          <section class="ss-card">
            <h2>
              <span>Select Low-Emission Daily Swaps</span>
              <span style="font-size:12px;color:var(--muted)">Toggle habits to recalculate CO2 &amp; PM2.5 drop</span>
            </h2>
            ${
              adv
                ? adv.recommendedSwaps
                    .map(s => {
                      const active = state.selectedSwaps.includes(s.id)
                      return `
                      <label class="ss-swap ${active ? 'active' : ''}">
                        <div class="ss-swap-top">
                          <span><input type="checkbox" data-swap-id="${s.id}" ${active ? 'checked' : ''} /> ${escapeHtml(s.title)}</span>
                          <span class="ss-pill">-${s.co2SavedKgPerWeek} kg CO2/wk · -${s.pm25ExposureDropPct}% PM2.5</span>
                        </div>
                        <div class="ss-swap-desc">
                          <strong>Swap:</strong> ${escapeHtml(s.greenAlternative)}<br />
                          ${escapeHtml(s.impactExplanation)}
                        </div>
                      </label>
                    `
                    })
                    .join('')
                : ''
            }
          </section>
        </div>
      </div>
    `

    root.querySelector<HTMLSelectElement>('#city-select')?.addEventListener('change', e => {
      state.cityId = (e.target as HTMLSelectElement).value
      void fetchCityAdvisory()
    })

    root.querySelector<HTMLSelectElement>('#profile-select')?.addEventListener('change', e => {
      state.profile = (e.target as HTMLSelectElement).value as HouseholdProfile
      recomputeLocal()
    })

    root.querySelector('#btn-sync')?.addEventListener('click', () => {
      void fetchCityAdvisory()
    })

    root.querySelectorAll<HTMLInputElement>('[data-swap-id]').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.swapId!
        if (cb.checked) {
          if (!state.selectedSwaps.includes(id)) state.selectedSwaps.push(id)
        } else {
          state.selectedSwaps = state.selectedSwaps.filter(x => x !== id)
        }
        recomputeLocal()
      })
    })
  }

  void fetchCityAdvisory()
}
