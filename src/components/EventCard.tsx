import { Link } from 'react-router'
import type { CompletionSummary, ScheduleEvent } from '../features/events/types.ts'
import type { UserId } from '../features/spaces/types.ts'
import CompletionSummaryView from './CompletionSummaryView'
import ConfirmationBadge from './ConfirmationBadge'
import EventDateTime from './EventDateTime'

export interface EventCardProps {
  event: ScheduleEvent
  completion: CompletionSummary
  memberNames: ReadonlyMap<UserId, string>
}

const internalName = /^(?:user-\S+|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/i

export default function EventCard({ event, completion, memberNames }: EventCardProps) {
  const members = completion.members.map(({ userId, confirmed }) => ({
    userId, confirmed, name: memberNames.get(userId)?.trim() ?? '',
  }))
  const canDisplay = members.length === 2 && members[0].userId !== members[1].userId &&
    members.every(({ userId, name }) =>
      userId.trim() && name && !memberNames.has(name) && !internalName.test(name),
    )

  return (
    <article className="card event-card">
      <h3>{event.title}</h3>
      <EventDateTime time={event.time} />
      {canDisplay ? (
        <>
          <div className="event-confirmations">
            {members.map(({ userId, name, confirmed }) => (
              <ConfirmationBadge key={userId} name={name} confirmed={confirmed} />
            ))}
          </div>
          <CompletionSummaryView status={completion.status} />
        </>
      ) : (
        <p>확인 정보를 표시할 수 없어요.</p>
      )}
      <Link to={'/events/' + event.id} aria-label={event.title + ' 상세 보기'}>
        상세 보기
      </Link>
    </article>
  )
}
