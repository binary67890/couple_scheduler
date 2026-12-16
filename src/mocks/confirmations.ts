import type { EventConfirmation } from '../features/events/types.ts'

// E09는 휴지통에서도 확인을 유지한다. E10의 두 확인은 수정 전 버전에 속한다.
export const mockConfirmations: readonly EventConfirmation[] = [
  { eventId: '3', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-14T06:10:00Z' },
  { eventId: '4', userId: 'user-b', eventVersion: 1, confirmedAt: '2026-12-15T11:10:00Z' },
  { eventId: '1', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-16T11:10:00Z' },
  { eventId: '1', userId: 'user-b', eventVersion: 1, confirmedAt: '2026-12-16T11:20:00Z' },
  { eventId: '6', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-18T17:10:00Z' },
  { eventId: '7', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-02T10:10:00Z' },
  { eventId: '7', userId: 'user-b', eventVersion: 1, confirmedAt: '2026-12-02T11:10:00Z' },
  { eventId: '9', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-10T10:00:00Z' },
  { eventId: '9', userId: 'user-b', eventVersion: 1, confirmedAt: '2026-12-10T11:00:00Z' },
  { eventId: '10', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-18T09:00:00Z' },
  { eventId: '10', userId: 'user-b', eventVersion: 1, confirmedAt: '2026-12-18T10:00:00Z' },
  { eventId: '11', userId: 'user-d', eventVersion: 1, confirmedAt: '2026-12-16T10:00:00Z' },
  { eventId: '11', userId: 'user-e', eventVersion: 1, confirmedAt: '2026-12-16T11:00:00Z' },
  { eventId: '15', userId: 'user-a', eventVersion: 1, confirmedAt: '2026-12-31T10:00:00Z' },
  { eventId: '15', userId: 'user-b', eventVersion: 1, confirmedAt: '2027-01-02T01:00:00Z' },
]
