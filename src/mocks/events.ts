import { initialEventMetadata, type ScheduleEvent } from '../features/events/types.ts'
import type { LocalDate } from '../lib/date.ts'

export const mockReferenceDate: LocalDate = '2026-12-16'

// E번호는 검증 사례다. E04의 ID는 기존 공원 산책 링크(/events/1)에 맞춘다.
export const mockEvents: readonly ScheduleEvent[] = [
  { // E01
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '2',
    spaceId: 'space-1',
    title: '예시 약속 01',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-13T01:00:00Z',
      endsAt: '2026-12-13T02:00:00Z',
    },
  },
  { // E02
    ...initialEventMetadata('user-b', '2026-11-01T00:00:00Z'),
    id: '3',
    spaceId: 'space-1',
    title: '예시 약속 02',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-14T05:00:00Z',
      endsAt: '2026-12-14T06:00:00Z',
    },
  },
  { // E03
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '4',
    spaceId: 'space-1',
    title: '예시 약속 03',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-15T10:00:00Z',
      endsAt: '2026-12-15T11:00:00Z',
    },
  },
  { // E04
    ...initialEventMetadata('user-b', '2026-11-01T00:00:00Z'),
    id: '1',
    spaceId: 'space-1',
    title: '공원 산책',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-16T10:00:00Z',
      endsAt: '2026-12-16T11:00:00Z',
    },
  },
  { // E05
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '5',
    spaceId: 'space-1',
    title: '여러 날 종일 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-16',
      endDate: '2026-12-18',
    },
  },
  { // E06
    ...initialEventMetadata('user-b', '2026-11-01T00:00:00Z'),
    id: '6',
    spaceId: 'space-1',
    title: '자정 경계 약속',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-18T13:00:00Z',
      endsAt: '2026-12-18T17:00:00Z',
    },
  },
  { // E07
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '7',
    spaceId: 'space-1',
    title: '월 경계 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-11-30',
      endDate: '2026-12-02',
    },
  },
  { // E08
    ...initialEventMetadata('user-b', '2026-11-01T00:00:00Z'),
    id: '8',
    spaceId: 'space-1',
    title: '연도 경계 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-31',
      endDate: '2027-01-02',
    },
  },
  { // E09
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '9',
    spaceId: 'space-1',
    title: '휴지통 약속 예시',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-10',
      endDate: '2026-12-10',
    },
    status: 'trashed',
    trashedBy: 'user-b',
    trashedAt: '2026-12-11T00:00:00Z',
  },
  { // E10
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '10',
    spaceId: 'space-1',
    title: '변경된 약속 예시',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-20T04:00:00Z',
      endsAt: '2026-12-20T05:00:00Z',
    },
    version: 2,
    updatedBy: 'user-b',
    updatedAt: '2026-12-19T02:00:00Z',
  },
  { // E11
    ...initialEventMetadata('user-d', '2026-11-01T00:00:00Z'),
    id: '11',
    spaceId: 'space-2',
    title: '두 번째 공간 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-16',
      endDate: '2026-12-16',
    },
  },
  { // E12
    ...initialEventMetadata('user-f', '2026-11-01T00:00:00Z'),
    id: '12',
    spaceId: 'space-3',
    title: '세 번째 공간 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-16',
      endDate: '2026-12-16',
    },
  },
  { // E13
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '13',
    spaceId: 'space-1',
    title: '자정 종료 약속',
    memo: null,
    time: {
      allDay: false,
      startsAt: '2026-12-19T13:00:00Z',
      endsAt: '2026-12-19T15:00:00Z',
    },
  },
  { // E14
    ...initialEventMetadata('user-b', '2026-11-01T00:00:00Z'),
    id: '14',
    spaceId: 'space-1',
    title: '윤년 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2028-02-29',
      endDate: '2028-02-29',
    },
  },
  { // E15
    ...initialEventMetadata('user-a', '2026-11-01T00:00:00Z'),
    id: '15',
    spaceId: 'space-1',
    title: '연말 약속',
    memo: null,
    time: {
      allDay: true,
      startDate: '2026-12-31',
      endDate: '2026-12-31',
    },
  },
]
