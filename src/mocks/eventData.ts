import { getCompletionSummary } from '../features/events/completion.ts'
import { getActiveEventsForSpace, getActiveSpaceForUser, sortEventsByStart } from '../features/events/eventQueries.ts'
import type { ScheduleEvent } from '../features/events/types.ts'
import type { UserId } from '../features/spaces/types.ts'
import { mockConfirmations } from './confirmations.ts'
import { mockEvents } from './events.ts'
import { mockSpaceMembers, mockSpaces } from './spaces.ts'
import { mockUsers } from './users.ts'

// 로컬 시제품의 표시용 선택이다. 실제 인증과 권한 검증은 서버에서 처리한다.
const currentUserId = 'user-a'

function mockName(userId: UserId) {
  return mockUsers.some(user => user.id === userId) && /^user-[a-g]$/.test(userId)
    ? '가상 사용자 ' + userId.slice(-1).toUpperCase()
    : ''
}

function getEventScope(userId: UserId) {
  const viewer = mockName(userId)
  if (!viewer) return { status: 'invalid' } as const
  const link = getActiveSpaceForUser(userId, mockSpaceMembers, mockSpaces)
  if (link.status !== 'connected') return link

  const memberNames = new Map<UserId, string>()
  for (const member of mockSpaceMembers) {
    if (member.isActive && member.spaceId === link.space.id) {
      memberNames.set(member.userId, mockName(member.userId))
    }
  }
  const events = getActiveEventsForSpace(mockEvents, link.space.id)
  return { status: 'connected', viewer, memberNames, events } as const
}

function prepareItem(event: ScheduleEvent) {
  // 다른 공간과의 중복 연결도 검사할 수 있도록 전체 연결 정보를 전달한다.
  const completion = getCompletionSummary(event, mockSpaceMembers, mockConfirmations)
  return { event, completion }
}

export function getMockEventList(userId = currentUserId) {
  const scope = getEventScope(userId)
  if (scope.status !== 'connected') return scope
  const { status, viewer, memberNames, events } = scope
  return { status, viewer, memberNames, items: sortEventsByStart(events).map(prepareItem) }
}

export function getMockEventDetail(id: string | undefined, userId = currentUserId) {
  const scope = getEventScope(userId)
  if (scope.status !== 'connected') return null
  const event = scope.events.find(event => event.id === id)
  if (!event) return null
  return { viewer: scope.viewer, memberNames: scope.memberNames, ...prepareItem(event) }
}
