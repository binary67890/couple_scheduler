import { addDays, isLocalDate, parseDate, toDateString } from '../../lib/date.ts'
import type { LocalDate } from '../../lib/date.ts'
import { getCalendarRange } from './calendarRange.ts'
import type { CalendarRange, CalendarView } from './types.ts'

export function validateCalendarRange({ startDate, endDateExclusive }: CalendarRange) {
  if (!isLocalDate(startDate) || !isLocalDate(endDateExclusive) || startDate >= endDateExclusive) {
    throw new RangeError('조회 기간이 올바르지 않습니다.')
  }
}

export function getDatesInRange(range: CalendarRange): LocalDate[] {
  validateCalendarRange(range)
  const dates: LocalDate[] = []
  for (let day = range.startDate; day < range.endDateExclusive; day = addDays(day, 1)) {
    dates.push(day)
  }
  return dates
}

// 기간과 겹치는 각 월을 그 달의 1일로 나타낸다.
export function getMonthsInRange(range: CalendarRange): LocalDate[] {
  validateCalendarRange(range)
  const months: LocalDate[] = []
  const date = parseDate(range.startDate)
  date.setUTCDate(1)
  const end = parseDate(range.endDateExclusive)
  while (date < end) {
    months.push(toDateString(date))
    date.setUTCMonth(date.getUTCMonth() + 1)
  }
  return months
}

export type MonthCalendarCell = LocalDate | null

export function getMonthCalendarCells(referenceDate: LocalDate): MonthCalendarCell[] {
  const range = getCalendarRange('month', referenceDate)
  const offset = parseDate(range.startDate).getUTCDay()
  const cells = Array<MonthCalendarCell>(offset).fill(null)
  cells.push(...getDatesInRange(range))
  while (cells.length % 7) cells.push(null)
  return cells
}

export function formatCalendarPeriod(view: CalendarView, referenceDate: LocalDate): string {
  const { startDate, endDateExclusive } = getCalendarRange(view, referenceDate)
  const start = parseDate(startDate)
  const year = start.getUTCFullYear()
  const month = start.getUTCMonth() + 1
  if (view === 'year') return `${year}년`
  if (view === 'quarter') return `${year}년 ${Math.ceil(month / 3)}분기`
  if (view === 'month') return `${year}년 ${month}월`

  const last = parseDate(addDays(endDateExclusive, -1))
  const lastYear = last.getUTCFullYear() === year ? '' : `${last.getUTCFullYear()}년 `
  return `${year}년 ${month}월 ${start.getUTCDate()}일 ~ ${lastYear}${last.getUTCMonth() + 1}월 ${last.getUTCDate()}일`
}
