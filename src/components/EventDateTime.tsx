import { formatEventDateTime } from '../features/events/formatEventDateTime.ts'
import type { EventTime } from '../features/events/types.ts'

export default function EventDateTime({ time }: { time: EventTime }) {
  const range = formatEventDateTime(time)
  if (!range) return <p>일정 날짜를 표시할 수 없어요.</p>

  const { start, end } = range
  return (
    <p>
      <time dateTime={start.dateTime}>{start.label}</time>
      {end && <> ~ <time dateTime={end.dateTime}>{end.label}</time></>}
      {time.allDay && ' 종일'}
    </p>
  )
}
