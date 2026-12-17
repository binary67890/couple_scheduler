import { parseUtc, seoulDate } from '../../lib/date.ts'
import type { CoupleSpace, SpaceId, SpaceMember, UserId } from '../spaces/types.ts'
import type { EventTime, ScheduleEvent } from './types.ts'
import { formatEventDateTime } from './formatEventDateTime.ts'

export function getActiveSpaceForUser(
  userId: UserId,
  members: readonly SpaceMember[],
  spaces: readonly CoupleSpace[],
) {
  const links = members.filter(member => member.isActive && member.userId === userId)
  if (!links.length) return { status: 'unconnected' } as const
  const space = spaces.find(space => space.id === links[0].spaceId)
  if (links.length !== 1 || !space?.id.trim()) return { status: 'invalid' } as const
  return { status: 'connected', space } as const
}

export function getActiveEventsForSpace(events: readonly ScheduleEvent[], spaceId: SpaceId) {
  return events.filter(event => event.spaceId === spaceId && event.status === 'active')
}

// 표시할 수 없는 날짜는 마지막에 두고 카드에서 기존 안내 문구를 보여 준다.
function startKey(time: EventTime) {
  if (!formatEventDateTime(time)) return null
  if (time.allDay) return { date: time.startDate, start: -Infinity }
  const start = parseUtc(time.startsAt)
  return { date: seoulDate(start), start }
}

const idOrder = new Intl.Collator('en', { numeric: true })

export function sortEventsByStart(events: readonly ScheduleEvent[]) {
  return events
    .map(event => ({ event, key: startKey(event.time) }))
    .sort((a, b) => {
      if (a.key && b.key) {
        if (a.key.date !== b.key.date) return a.key.date < b.key.date ? -1 : 1
        if (a.key.start !== b.key.start) return a.key.start - b.key.start
      } else if (a.key || b.key) {
        return a.key ? -1 : 1
      }
      const left = a.event.id
      const right = b.event.id
      return idOrder.compare(left, right) || (left === right ? 0 : left < right ? -1 : 1)
    })
    .map(({ event }) => event)
}
