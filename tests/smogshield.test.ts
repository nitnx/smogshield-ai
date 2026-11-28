import { describe, expect, it } from 'vitest'
import {
  buildFallbackHourly,
  classifySeverity,
  generateAdvisory,
  INDIAN_CITIES,
} from '../src/core/advisor'

describe('SmogShield AI urban air quality advisor', () => {
  it('classifies PM2.5 severity levels accurately', () => {
    expect(classifySeverity(30)).toBe('Moderate')
    expect(classifySeverity(65)).toBe('Poor')
    expect(classifySeverity(115)).toBe('Severe')
    expect(classifySeverity(185)).toBe('Hazardous')
  })

  it('identifies afternoon thermal dispersion ventilation window cleanly', () => {
    const delhi = INDIAN_CITIES[0]
    const hourly = buildFallbackHourly(delhi)
    const adv = generateAdvisory(delhi, hourly, 'family_kids', ['metro-commute', 'diy-corsirosenthal'], false)
    expect(adv.hourly).toHaveLength(24)
    expect(adv.indoorProtocol).toHaveLength(3)
    expect(adv.aiNarrative).toContain('New Delhi')
    expect(adv.aiNarrative).toContain('16.3 kg CO2')
  })
})
