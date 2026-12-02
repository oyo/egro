import type { Release } from '@/shared/types/data'
import meta from '@/asset/data/meta.json'
import { Crypt } from '@/shared/features/crypt'

const release = meta as Release
const DATE_FORMAT = /\d{4}(-\d{2}){2}/

export const fetchLatestStatic = (path: string) => {
  try {
    return fetch(`${path}?${release.hash[path] ?? ''}`)
  } catch {
    return {
      text: () => 'error',
      json: () => '"error"',
    }
  }
}

export const fetchEncrypted = async (path: string) =>
  await Crypt.decryptData(await (await fetchLatestStatic(path)).text())

export function* chunks<T>(arr: T[], n: number): Generator<T[], void> {
  for (let i = 0; i < arr.length; i += n) {
    yield arr.slice(i, i + n)
  }
}

export const daysBetweenDates = (s1: string, s2: string) => {
  if (!(DATE_FORMAT.test(s1) && DATE_FORMAT.test(s1)))
    throw { error: 'date format must be YYYY-MM-DD' }
  const oneDayMs = 24 * 60 * 60 * 1000
  const t1 = s1.split('-').map(Number)
  const t2 = s2.split('-').map(Number)
  const d1 = new Date(t1[0], t1[1] - 1, t1[2]).getTime()
  const d2 = new Date(t2[0], t2[1] - 1, t2[2]).getTime()
  return Math.round((d2 - d1) / oneDayMs)
}

type SeriesValue = {
  time: string
  value: number
}
let seriesWP: SeriesValue[] = []

export const readWP = async (tb: string) => {
  if (seriesWP.length === 0) {
    const today = new Date().toISOString().substring(0, 10)
    seriesWP = [{ time: '2016-10-01', value: 0 }].concat(
      (await Crypt.decryptData(tb.trim()))
        .split('\n')
        .map((r) => r.split(','))
        .map((r) => ({ time: r[0], value: Number(r[1]) })),
    )
    const lastItem = seriesWP[seriesWP.length - 1]
    if (lastItem.time !== today)
      seriesWP.push({
        time: today,
        value: lastItem.value,
      })
  }
  return seriesWP
}

export const getWPforDate = (date: string): number => {
  const wp = seriesWP
  if (wp.length < 1) return Infinity
  if (wp.length === 1) return wp[0].value
  const enclose = wp.reduce(
    (a, c, i) => {
      if (c.time <= date) a.lower = i
      if (a.upper === wp.length - 1 && date <= c.time) a.upper = i
      return a
    },
    {
      lower: 0,
      upper: wp.length - 1,
    },
  )
  const li = enclose.lower
  const ui = enclose.upper
  if (li === ui) return wp[li].value
  const l = wp[li]
  const u = wp[ui]
  const d = u.value - l.value
  const td = daysBetweenDates(l.time, u.time)
  const tl = daysBetweenDates(l.time, date)
  return l.value + d * (tl / td)
}
