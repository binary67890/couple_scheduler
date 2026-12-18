import EmptyState from './EmptyState'
import EventCard, { type EventCardProps } from './EventCard'

interface EventListProps {
  items: readonly Pick<EventCardProps, 'event' | 'completion'>[]
  memberNames: EventCardProps['memberNames']
  emptyMessage: string
  detailSearch?: string
}

export default function EventList({ items, memberNames, emptyMessage, detailSearch }: EventListProps) {
  if (!items.length) return <EmptyState message={emptyMessage} />

  return (
    <ul className="event-list">
      {items.map(({ event, completion }) => (
        <li key={event.id}>
          <EventCard detailSearch={detailSearch} event={event} completion={completion} memberNames={memberNames} />
        </li>
      ))}
    </ul>
  )
}
