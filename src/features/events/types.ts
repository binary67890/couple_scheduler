import type { LocalDate, UtcDateTime } from '../../lib/date.ts'
import type { SpaceId, UserId } from '../spaces/types.ts'

export type EventId = string
export type EventStatus = 'active' | 'cancellation_requested' | 'cancelled' | 'trashed'

export interface TimedEventTime {
  allDay: false
  startsAt: UtcDateTime
  endsAt: UtcDateTime
}

export interface AllDayEventTime {
  allDay: true
  startDate: LocalDate
  endDate: LocalDate // 포함
}

export type EventTime = TimedEventTime | AllDayEventTime

export interface EventInput {
  title: string
  memo: string | null
  time: EventTime
}

export interface ScheduleEvent extends EventInput {
  id: EventId
  spaceId: SpaceId
  request?: { id: string, requestedBy: UserId, reason: string | null } | null
  status: EventStatus
  version: number
  createdBy: UserId
  createdAt: UtcDateTime
  updatedBy: UserId
  updatedAt: UtcDateTime
  trashedBy: UserId | null
  trashedAt: UtcDateTime | null
}

export interface EventConfirmation {
  eventId: EventId
  userId: UserId
  eventVersion: number
  confirmedAt: UtcDateTime
}

export type CompletionStatus = 'none' | 'partial' | 'complete'

export interface MemberConfirmation {
  userId: UserId
  confirmed: boolean
}

export interface CompletionSummary {
  status: CompletionStatus
  members: MemberConfirmation[]
}

// 등록 화면이나 저장 요청과 분리한 최초 메타데이터 기본값
export function initialEventMetadata(createdBy: UserId, createdAt: UtcDateTime) {
  return {
    status: 'active' as const,
    version: 1,
    createdBy,
    createdAt,
    updatedBy: createdBy,
    updatedAt: createdAt,
    trashedBy: null,
    trashedAt: null,
  }
}
