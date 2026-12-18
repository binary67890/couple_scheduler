import type { EventCardProps } from './EventCard'

const seoul = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short',
})

export default function EventState({ event, memberNames }: Pick<EventCardProps, 'event' | 'memberNames'>) {
  if (event.status === 'active') return null
  if (event.status === 'trashed') return (
    <p className="event-warning">
      휴지통으로 이동 · {memberNames.get(event.trashedBy ?? '') ?? '구성원'}
      {event.trashedAt && <> · <time dateTime={event.trashedAt}>{seoul.format(new Date(event.trashedAt))}</time> (서울)</>}
    </p>
  )
  return (
    <div className="event-warning">
      <strong>{event.status === 'cancelled' ? '취소된 약속' : '취소 요청 중'}</strong>
      {event.request && <> · 요청자 {memberNames.get(event.request.requestedBy) ?? '구성원'}</>}
      {event.request?.reason && <p className="event-memo">취소 이유 · {event.request.reason}</p>}
    </div>
  )
}
