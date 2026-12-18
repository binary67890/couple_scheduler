import { Link } from 'react-router'
import type { CompletionSummary, ScheduleEvent } from '../features/events/types.ts'
import type { UserId } from '../features/spaces/types.ts'
import EventState from './EventState'
import EventConfirmations from './EventConfirmations'
import EventDateTime from './EventDateTime'

export interface EventCardProps {
  detailSearch?: string
  event: ScheduleEvent
  completion: CompletionSummary
  memberNames: ReadonlyMap<UserId, string>
}

export default function EventCard({ event, completion, memberNames, detailSearch = '' }: EventCardProps) {
  return (
    <article className="card event-card">
      <h3>{event.title}</h3>
      <EventDateTime time={event.time} />
      <EventState event={event} memberNames={memberNames} />
      {event.status !== 'cancelled' && <EventConfirmations completion={completion} memberNames={memberNames} />}
      <Link to={'/events/' + event.id + detailSearch} aria-label={event.title + ' 상세 보기'}>
        상세 보기
      </Link>
    </article>
  )
}
