import EmptyState from './EmptyState'
import EventCard, { type EventCardProps } from './EventCard'

interface EventListProps {
  items: readonly Pick<EventCardProps, 'event' | 'completion'>[]
  memberNames: EventCardProps['memberNames']
  emptyMessage: string
}

export default function EventList({ items, memberNames, emptyMessage }: EventListProps) {
  if (!items.length) return <EmptyState message={emptyMessage} />

  return (
    <ul className="event-list">
      {items.map(({ event, completion }) => (
        <li key={event.id}>
          <EventCard event={event} completion={completion} memberNames={memberNames} />
        </li>
      ))}
    </ul>
  )
}
