import { addDays, parseDate, seoulDate, toDateString } from '../../lib/date.ts'
import type { LocalDate } from '../../lib/date.ts'
import type { CalendarRange, CalendarState, CalendarView } from './types.ts'

export function initialCalendarState(now = Date.now()): CalendarState {
  const today = seoulDate(now)
  return { view: 'month', referenceDate: today, selectedDate: today }
}

export function changeCalendarView(state: CalendarState, view: CalendarView): CalendarState {
  return { ...state, view, referenceDate: state.selectedDate }
}

export function getCalendarRange(view: CalendarView, referenceDate: LocalDate): CalendarRange {
  const date = parseDate(referenceDate)
  if (view === 'week') {
    const startDate = addDays(referenceDate, -date.getUTCDay())
    return { startDate, endDateExclusive: addDays(startDate, 7) }
  }

  // 월 인덱스는 0부터 시작한다. 31일에서 짧은 달로 넘어가기 전에 1일로 맞춘다.
  const months = { month: 1, quarter: 3, year: 12 }[view]
  const firstMonth = Math.floor(date.getUTCMonth() / months) * months
  date.setUTCMonth(firstMonth, 1)
  const startDate = toDateString(date)
  date.setUTCMonth(firstMonth + months, 1)
  return { startDate, endDateExclusive: toDateString(date) }
}
