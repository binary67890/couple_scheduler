import type { SpaceMember } from '../spaces/types.ts'
import type { CompletionSummary, EventConfirmation, ScheduleEvent } from './types.ts'

// 조회된 데이터의 표시용 계산이다. 실제 권한은 서버에서 검증해야 한다.
export function getCompletionSummary(
  event: ScheduleEvent,
  members: readonly SpaceMember[],
  confirmations: readonly EventConfirmation[],
): CompletionSummary {
  const active = members.filter(member => member.isActive)
  const local = active.filter(member => member.spaceId === event.spaceId)
  const invalidMember = local.some(member =>
    !member.userId.trim() ||
    active.some(other => other.userId === member.userId && other.spaceId !== event.spaceId),
  )
  const ids = new Set(local.map(member => member.userId))
  if (!event.id.trim() || !event.spaceId.trim() || invalidMember ||
      ids.size !== local.length || ids.size > 2 ||
      !Number.isSafeInteger(event.version) || event.version < 1) {
    return { status: 'none', members: [] }
  }

  const confirmed = new Set(
    confirmations
      .filter(row => event.status !== 'cancelled' && row.eventId === event.id && row.eventVersion === event.version &&
        ids.has(row.userId))
      .map(row => row.userId),
  )
  return {
    status: confirmed.size === 2 ? 'complete' : confirmed.size === 1 ? 'partial' : 'none',
    members: local.map(({ userId }) => ({ userId, confirmed: confirmed.has(userId) })),
  }
}

// 휴지통에서도 원본 확인은 유지하되 활성 일정만 함께한 약속에 표시한다.
export function isCompletedRecord(
  event: ScheduleEvent,
  members: readonly SpaceMember[],
  confirmations: readonly EventConfirmation[],
): boolean {
  return event.status === 'active' &&
    getCompletionSummary(event, members, confirmations).status === 'complete'
}
