export interface IndianCity {
  id: string
  name: string
  lat: number
  lon: number
  winterBaselinePm25: number
}

export interface HourlyAqiPoint {
  hourLabel: string
  pm25: number
  pm10: number
  no2: number
  aqi: number
  cigarettesEquivalentPerDay: number
}

export type HouseholdProfile = 'family_kids' | 'student_commuter' | 'elderly_asthma' | 'runner_athlete'

export interface LowEmissionSwap {
  id: string
  title: string
  currentHabit: string
  greenAlternative: string
  co2SavedKgPerWeek: number
  pm25ExposureDropPct: number
  impactExplanation: string
}

export interface AirQualityAdvisory {
  city: IndianCity
  live: boolean
  current: HourlyAqiPoint
  cleanestVentilationWindow: string
  worstSmogPeak: string
  severity: 'Moderate' | 'Poor' | 'Severe' | 'Hazardous'
  hourly: HourlyAqiPoint[]
  indoorProtocol: string[]
  recommendedSwaps: LowEmissionSwap[]
  aiNarrative: string
}
