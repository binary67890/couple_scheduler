import { getCalendarRange } from './calendarRange.ts'
import type { CalendarState } from './types.ts'

export function readCalendarSearch(params: URLSearchParams): CalendarState | null {
  const view = params.get('view')
  const referenceDate = params.get('referenceDate')
  const selectedDate = params.get('selectedDate')
  if (view !== 'week' && view !== 'month' && view !== 'quarter' && view !== 'year') return null
  if (!referenceDate || !selectedDate) return null

  // 선택일이 조회 기간 밖이어도 복귀할 기간까지 유효해야 한다.
  try {
    getCalendarRange(view, referenceDate)
    getCalendarRange(view, selectedDate)
    return { view, referenceDate, selectedDate }
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}

export function calendarSearch(state: CalendarState) {
  return '?' + new URLSearchParams({ ...state }).toString()
}
