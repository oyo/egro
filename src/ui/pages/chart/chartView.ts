import './style.css'
import {
  LineSeries,
  BaselineSeries,
  createChart,
  type BaselineStyleOptions,
  type DeepPartial,
  type IChartApi,
  type SeriesOptionsCommon,
  type LineStyleOptions,
} from 'lightweight-charts'
import { N, Viewable } from '@/util/ui'
import { NavState } from '@/shared/features/nav'
import { setFilterValue } from '@/ui/pages/account/accountTable'
import { AccountState } from '@/shared/features/account'
import { getWPforDate, readWP } from '@/util/data'
import tb from '@/asset/data/tb.txt?raw'

const styleWp: DeepPartial<LineStyleOptions & SeriesOptionsCommon> = {
  color: '#a080ff',
  lineWidth: 2,
}

const styleAcc: DeepPartial<LineStyleOptions & SeriesOptionsCommon> = {
  color: '#00b000',
  lineWidth: 2,
}

const styleSum: DeepPartial<BaselineStyleOptions & SeriesOptionsCommon> = {
  baseLineColor: 'white',
  topFillColor1: '#00b000',
  topFillColor2: 'rgba(0, 176, 0, 0.2)',
  bottomFillColor1: 'orange',
  bottomFillColor2: 'rgba(255, 165, 0, 0.2)',
  topLineColor: '#00b000',
  bottomLineColor: 'orange',
  lineWidth: 2,
}

export class ChartView extends Viewable {
  chart?: IChartApi
  rows: string[][] = []

  constructor() {
    super()
    this.view = N('div', undefined, { class: 'chart-view' })
    AccountState.subscribe(this.setData.bind(this))
  }

  async setData(rows: string[][]) {
    if (rows) this.rows = rows
    this.clear()
    const dim = {
      width: window.innerWidth * 0.96,
      height: window.innerHeight,
    }
    this.chart = createChart(this.view as HTMLElement, dim)
    this.chart.subscribeClick((param) => {
      if (!param.point || !param.time) return
      setFilterValue(param.time as string)
      NavState.setPage('account')
    })
    this.chart.applyOptions({
      localization: {
        priceFormatter: (v: number) => Math.round(v).toString(),
      },
    })

    const seriesWP = (await readWP(tb)).map((r) => ({ ...r, value: Math.round(r.value) }))

    const series = [{ time: '2016-10-01', value: 0 }]
      .concat(
        Object.values(
          this.rows
            .map((r) => ({
              time: r[1] as string,
              value: Number(r[6]),
            }))
            .sort((a, b) => a.time.localeCompare(b.time))
            .reduce(
              (a, c) => {
                a[c.time] = c
                return a
              },
              {} as Record<string, { time: string; value: number }>,
            ),
        ),
      )
      .map((r) => ({ ...r, value: Math.round(r.value) }))
    const today = new Date().toISOString().substring(0, 10)
    const lastItem = series[series.length - 1]
    if (lastItem.time !== today)
      series.push({
        time: today,
        value: lastItem.value,
      })
    const seriesSum = series.map((r) => ({
      time: r.time,
      value: Math.round(r.value + getWPforDate(r.time)),
    }))

    const chartSeriesWP = this.chart.addSeries(LineSeries, styleWp)
    chartSeriesWP.setData(seriesWP)
    const chartSeriesAcc = this.chart.addSeries(LineSeries, styleAcc)
    chartSeriesAcc.setData(series)
    const chartSeriesSum = this.chart.addSeries(BaselineSeries, styleSum)
    chartSeriesSum.setData(seriesSum)

    this.chart.timeScale().setVisibleRange({
      from: `${Number(today.substring(0, 4)) - 2}-01-01`,
      to: series[series.length - 1].time,
    })

    window.addEventListener('resize', (_e: Event) => {
      const dim = {
        width: window.innerWidth * 0.96,
        height: window.innerHeight,
      }
      this.chart?.resize(dim.width, dim.height)
    })
  }
}
