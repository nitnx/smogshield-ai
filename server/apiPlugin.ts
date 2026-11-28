import dns from 'node:dns'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import {
  buildFallbackHourly,
  buildHourlyPoints,
  generateAdvisory,
  INDIAN_CITIES,
} from '../src/core/advisor.ts'
import type { HouseholdProfile } from '../src/core/types.ts'

dns.setDefaultResultOrder('ipv4first')

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

async function handleAirAdvisory(reqUrl: string, res: ServerResponse): Promise<void> {
  const parsed = new URL(reqUrl, 'http://localhost')
  const cityId = parsed.searchParams.get('city') ?? 'delhi'
  const profile = (parsed.searchParams.get('profile') ?? 'family_kids') as HouseholdProfile
  const swapIds = (parsed.searchParams.get('swaps') ?? 'metro-commute,diy-corsirosenthal')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

  const city = INDIAN_CITIES.find(c => c.id === cityId) ?? INDIAN_CITIES[0]
  const apiUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}` +
    `&hourly=pm10,pm2_5,nitrogen_dioxide,european_aqi&forecast_days=1&timezone=Asia%2FKolkata`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5500)
  let live = false
  let hourly

  try {
    const resp = await fetch(apiUrl, { signal: controller.signal })
    if (resp.ok) {
      const json = (await resp.json()) as {
        hourly?: {
          time?: string[]
          pm2_5?: number[]
          pm10?: number[]
          nitrogen_dioxide?: number[]
          european_aqi?: number[]
        }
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
    // use seasonal winter baseline fallback
  } finally {
    clearTimeout(timer)
  }

  if (!hourly) {
    hourly = buildFallbackHourly(city)
  }

  const advisory = generateAdvisory(city, hourly, profile, swapIds, live)
  sendJson(res, 200, advisory)
}

export function apiPlugin(): Plugin {
  return {
    name: 'smogshield-api',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const url = req.url ?? ''
        if (url === '/api/health') {
          sendJson(res, 200, { ok: true, service: 'smogshield-ai', ts: new Date().toISOString() })
          return
        }
        if (url.startsWith('/api/advisory')) {
          await handleAirAdvisory(url, res)
          return
        }
        next()
      })
    },
  }
}
