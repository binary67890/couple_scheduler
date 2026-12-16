import { parseDate, parseUtc, seoulDate } from '../../lib/date.ts'
import type { EventTime } from './types.ts'

// 날짜 전용 값은 서울 날짜로 변환한 뒤 UTC 필드 그대로 읽는다.
const calendarDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
})
const clock = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour12: true, hour: 'numeric', minute: '2-digit',
})

function dateLabel(date: string) {
  return calendarDate.format(parseDate(date))
}

export function formatEventDateTime(time: EventTime) {
  try {
    if (time.allDay) {
      const { startDate, endDate } = time
      if (startDate > endDate) return null
      return {
        start: { dateTime: startDate, label: dateLabel(startDate) },
        end: startDate === endDate ? null : { dateTime: endDate, label: dateLabel(endDate) },
      }
    }

    const start = parseUtc(time.startsAt)
    const end = parseUtc(time.endsAt)
    if (start >= end) return null

    const first = seoulDate(start)
    const last = seoulDate(end)
    // 달력에 표시되는 마지막 날과 달리 여기서는 실제 종료 시각을 보여 준다.
    const endClock = seoulDate(end - 1) !== last ? '자정' : clock.format(end)
    return {
      start: { dateTime: time.startsAt, label: dateLabel(first) + ' ' + clock.format(start) },
      end: {
        dateTime: time.endsAt,
        label: first === last ? endClock : dateLabel(last) + ' ' + endClock,
      },
    }
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}
