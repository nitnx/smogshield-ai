import type {
  AirQualityAdvisory,
  HouseholdProfile,
  HourlyAqiPoint,
  IndianCity,
  LowEmissionSwap,
} from './types'

export const INDIAN_CITIES: IndianCity[] = [
  { id: 'delhi', name: 'New Delhi (NCR)', lat: 28.6139, lon: 77.209, winterBaselinePm25: 145 },
  { id: 'gurugram', name: 'Gurugram (Sector 51)', lat: 28.4595, lon: 77.0266, winterBaselinePm25: 132 },
  { id: 'mumbai', name: 'Mumbai (BKC)', lat: 19.076, lon: 72.8777, winterBaselinePm25: 62 },
  { id: 'bengaluru', name: 'Bengaluru (CBD)', lat: 12.9716, lon: 77.5946, winterBaselinePm25: 34 },
  { id: 'kolkata', name: 'Kolkata (Salt Lake)', lat: 22.5726, lon: 88.3639, winterBaselinePm25: 94 },
]

export const PROFILE_LABELS: Record<HouseholdProfile, string> = {
  family_kids: 'Family with School Children',
  student_commuter: 'College Student Commuter',
  elderly_asthma: 'Elderly / Respiratory Sensitive',
  runner_athlete: 'Outdoor Fitness & Cyclists',
}

export const SUSTAINABLE_SWAPS: LowEmissionSwap[] = [
  {
    id: 'metro-commute',
    title: 'Metro / EV Shuttle vs Solo Petrol Cab',
    currentHabit: 'Daily 16 km solo petrol car/cab trip',
    greenAlternative: 'Delhi/City Metro + last-mile e-rickshaw',
    co2SavedKgPerWeek: 14.8,
    pm25ExposureDropPct: 48,
    impactExplanation:
      'Tailpipe exhaust spikes PM2.5 inside slow-moving traffic cabins; switching cuts personal inhaled ultrafine dose nearly in half and removes 14.8 kg CO2/week.',
  },
  {
    id: 'induction-cooking',
    title: 'Ventilated Electric / Induction Meals',
    currentHabit: 'High-heat indoor frying without exhaust hood',
    greenAlternative: 'Pre-scheduled induction cooking + chimney vent during midday window',
    co2SavedKgPerWeek: 4.2,
    pm25ExposureDropPct: 35,
    impactExplanation:
      'Indoor cooking fumes routinely push kitchen PM2.5 above 250 ug/m3 for 2 hours; hood ventilation + electric heat keeps indoor air clean.',
  },
  {
    id: 'diy-corsirosenthal',
    title: 'DIY HEPA / Corsi-Rosenthal Box vs Open Window',
    currentHabit: 'Leave balcony windows cracked during peak 6–10 AM inversion',
    greenAlternative: 'Seal gaps at night & run 120m3/h MERV-13/HEPA fan loop',
    co2SavedKgPerWeek: 1.5,
    pm25ExposureDropPct: 68,
    impactExplanation:
      'Cold winter air traps soot close to ground level until midday thermal mixing. Sealing cracks at dawn and ventilating only in the afternoon drops indoor PM2.5 by up to 68%.',
  },
  {
    id: 'carpool-wfh',
    title: 'Twice-Weekly Remote Study / Sync Hybrid Day',
    currentHabit: '5-day peak-hour road commute in winter haze',
    greenAlternative: '2 remote asynchronous days during AQI > 100 alerts',
    co2SavedKgPerWeek: 11.4,
    pm25ExposureDropPct: 40,
    impactExplanation:
      'Each avoided rush-hour trip prevents congestion idling emissions and eliminates 90 minutes of high-exposure kerbside PM2.5 inhalation.',
  },
]

export function classifySeverity(pm25: number): AirQualityAdvisory['severity'] {
  if (pm25 >= 150) return 'Hazardous'
  if (pm25 >= 90) return 'Severe'
  if (pm25 >= 45) return 'Poor'
  return 'Moderate'
}

export function buildHourlyPoints(
  timestamps: string[],
  pm25Arr: number[],
  pm10Arr: number[],
  no2Arr: number[],
  aqiArr: number[],
): HourlyAqiPoint[] {
  const len = Math.min(24, timestamps.length)
  const out: HourlyAqiPoint[] = []
  for (let i = 0; i < len; i++) {
    const pm25 = Number(Math.max(5, pm25Arr[i] ?? 40).toFixed(1))
    const pm10 = Number(Math.max(10, pm10Arr[i] ?? pm25 * 1.6).toFixed(1))
    const no2 = Number(Math.max(4, no2Arr[i] ?? 28).toFixed(1))
    const aqi = Math.round(aqiArr[i] ?? Math.min(500, pm25 * 2.1))
    // Berkeley Earth equivalence: ~22 ug/m3 PM2.5 over 24h ≈ 1 cigarette/day
    const cigs = Number((pm25 / 22).toFixed(1))
    const hourLabel = timestamps[i].includes('T') ? timestamps[i].slice(11, 16) : timestamps[i]
    out.push({ hourLabel, pm25, pm10, no2, aqi, cigarettesEquivalentPerDay: cigs })
  }
  return out
}

export function generateAdvisory(
  city: IndianCity,
  hourly: HourlyAqiPoint[],
  profile: HouseholdProfile,
  selectedSwapIds: string[],
  live: boolean,
): AirQualityAdvisory {
  const current = hourly[0] ?? {
    hourLabel: 'Now',
    pm25: city.winterBaselinePm25,
    pm10: city.winterBaselinePm25 * 1.6,
    no2: 34,
    aqi: 140,
    cigarettesEquivalentPerDay: Number((city.winterBaselinePm25 / 22).toFixed(1)),
  }

  let cleanest = current
  let worst = current
  for (const h of hourly) {
    if (h.pm25 < cleanest.pm25) cleanest = h
    if (h.pm25 > worst.pm25) worst = h
  }

  const severity = classifySeverity(current.pm25)
  const indoorProtocol = [
    `Cross-ventilate ONLY around ${cleanest.hourLabel} (lowest forecasted PM2.5: ${cleanest.pm25} ug/m3).`,
    `Seal windows and pause outdoor errands near ${worst.hourLabel} peak inversion (${worst.pm25} ug/m3).`,
    profile === 'elderly_asthma' || profile === 'family_kids'
      ? 'Use fitted N95 masks outdoors, wet-mop floors instead of dry sweeping, and keep HEPA purifier in bedroom on Medium.'
      : 'Wear a snug N95 mask on traffic corridors and shift intense cardio indoors until afternoon dispersion.',
  ]

  const activeSwaps = SUSTAINABLE_SWAPS.filter(s => selectedSwapIds.includes(s.id))
  const totalCo2 = Number(activeSwaps.reduce((a, b) => a + b.co2SavedKgPerWeek, 0).toFixed(1))
  const combinedDrop = Math.min(
    85,
    Math.round(activeSwaps.reduce((acc, s) => acc + (1 - acc / 100) * s.pm25ExposureDropPct, 0)),
  )

  const aiNarrative =
    `${city.name} currently reads ${current.pm25} ug/m3 PM2.5 (${severity}, ~${current.cigarettesEquivalentPerDay} cigarettes/day inhaled baseline). ` +
    `For a ${PROFILE_LABELS[profile]}, adopting ${activeSwaps.length} sustainable swaps cuts weekly transport/household emissions by ${totalCo2} kg CO2 ` +
    `while lowering personal particulate intake by ~${combinedDrop}%.`

  return {
    city,
    live,
    current,
    cleanestVentilationWindow: `${cleanest.hourLabel} (${cleanest.pm25} ug/m3)`,
    worstSmogPeak: `${worst.hourLabel} (${worst.pm25} ug/m3)`,
    severity,
    hourly,
    indoorProtocol,
    recommendedSwaps: SUSTAINABLE_SWAPS,
    aiNarrative,
  }
}

export function buildFallbackHourly(city: IndianCity): HourlyAqiPoint[] {
  const now = new Date()
  now.setMinutes(0, 0, 0)
  const timestamps: string[] = []
  const pm25Arr: number[] = []
  const pm10Arr: number[] = []
  const no2Arr: number[] = []
  const aqiArr: number[] = []

  for (let i = 0; i < 24; i++) {
    const dt = new Date(now.getTime() + i * 3600_000)
    const hr = dt.getHours()
    // Winter smog peaks at morning (7-9h) & night (21-23h), dips at 14-16h solar mixing
    const dip = Math.exp(-Math.pow((hr - 15) / 3.2, 2)) * 0.42
    const val = Math.max(15, city.winterBaselinePm25 * (1.08 - dip))
    timestamps.push(dt.toISOString().slice(0, 16))
    pm25Arr.push(val)
    pm10Arr.push(val * 1.55)
    no2Arr.push(28 + (1 - dip) * 24)
    aqiArr.push(Math.round(val * 1.9))
  }
  return buildHourlyPoints(timestamps, pm25Arr, pm10Arr, no2Arr, aqiArr)
}
