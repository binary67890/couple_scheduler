import type { LocalDate } from '../../lib/date.ts'

export type CalendarView = 'week' | 'month' | 'quarter' | 'year'

export interface CalendarRange {
  startDate: LocalDate
  endDateExclusive: LocalDate
}

export interface CalendarState {
  view: CalendarView
  referenceDate: LocalDate // 탐색 중인 기간의 기준
  selectedDate: LocalDate // 사용자가 고른 날짜
}
