import { addDays, isLocalDate, parseUtc, seoulDate } from '../../lib/date.ts'
import type { LocalDate } from '../../lib/date.ts'
import type { CalendarRange } from '../calendar/types.ts'
import type { EventId, EventTime, ScheduleEvent } from './types.ts'

export function isEventInRange(time: EventTime, range: CalendarRange): boolean {
  const { startDate, endDateExclusive } = range
  if (!isLocalDate(startDate) || !isLocalDate(endDateExclusive) || startDate >= endDateExclusive) {
    throw new RangeError('조회 기간이 올바르지 않습니다.')
  }

  if (time.allDay) {
    if (!isLocalDate(time.startDate) || !isLocalDate(time.endDate) || time.startDate > time.endDate) {
      throw new RangeError('종일 일정의 날짜가 올바르지 않습니다.')
    }
    return time.startDate < endDateExclusive && time.endDate >= startDate
  }

  const start = parseUtc(time.startsAt)
  const end = parseUtc(time.endsAt)
  if (end <= start) throw new RangeError('종료 시각은 시작 시각 이후여야 합니다.')
  // 종료 직전의 마지막 밀리초가 속한 서울 날짜까지만 표시한다.
  return seoulDate(start) < endDateExclusive && seoulDate(end - 1) >= startDate
}

export function isEventOnDate(time: EventTime, date: LocalDate): boolean {
  return isEventInRange(time, { startDate: date, endDateExclusive: addDays(date, 1) })
}

// 같은 공간에서 조회한 원본을 대상으로 기간 목록에는 ID당 한 번만 담는다.
export function getEventsInRange(events: readonly ScheduleEvent[], range: CalendarRange) {
  const result = new Map<EventId, ScheduleEvent>()
  for (const event of events) {
    if (isEventInRange(event.time, range)) result.set(event.id, event)
  }
  return [...result.values()]
}
