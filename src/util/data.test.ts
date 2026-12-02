import { describe, expect, it } from 'vite-plus/test'
import { daysBetweenDates } from './data'

const dates = ['2016-01-01', '2016-12-31', '2017-01-01', '2026-01-01']

describe('data', () => {
  it('days between dates', () => {
    expect(daysBetweenDates(dates[0], dates[1])).toBe(365)
    expect(daysBetweenDates(dates[1], dates[0])).toBe(-365)
    expect(daysBetweenDates(dates[1], dates[2])).toBe(1)
    expect(daysBetweenDates(dates[0], dates[3])).toBe(3653)
  })
})
