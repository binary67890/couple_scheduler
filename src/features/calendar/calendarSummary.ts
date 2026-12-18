import { addDays } from '../../lib/date.ts'
import type { LocalDate } from '../../lib/date.ts'
import { isEventInRange, isEventOnDate } from '../events/eventDates.ts'
import type { CompletionSummary, EventId, EventTime, ScheduleEvent } from '../events/types.ts'
import { validateCalendarRange } from './calendarDates.ts'
import type { CalendarRange } from './types.ts'

// 호출부에서 한 공간의 활성 일정과 현재 버전의 확인 결과를 준비한다.
interface CalendarItem {
  event: ScheduleEvent
  completion: CompletionSummary
}

function summarize(source: readonly CalendarItem[], matches: (time: EventTime) => boolean) {
  const unique = new Map<EventId, CalendarItem>()
  const invalidEventIds: EventId[] = []
  for (const item of source) {
    const { event } = item
    if (event.status !== 'active' || unique.has(event.id)) continue
    let included: boolean
    try {
      included = matches(event.time)
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      invalidEventIds.push(event.id)
      continue
    }
    if (included) unique.set(event.id, item)
  }

  const items = [...unique.values()]
  const completed = items.filter(item => item.completion.status === 'complete').length
  return { items, total: items.length, completed, incomplete: items.length - completed, invalidEventIds }
}

export function getDateSummary(source: readonly CalendarItem[], date: LocalDate) {
  // 조회일과 다음 날의 오류를 개별 일정 오류로 분류하지 않는다.
  addDays(date, 1)
  return summarize(source, time => isEventOnDate(time, date))
}

export function getPeriodSummary(source: readonly CalendarItem[], range: CalendarRange) {
  validateCalendarRange(range)
  return summarize(source, time => isEventInRange(time, range))
}
