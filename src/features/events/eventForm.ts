import { isLocalDate, parseUtc, seoulDate } from '../../lib/date.ts'
import type { EventInput, ScheduleEvent } from './types.ts'

export interface EventDraft {
  title: string
  memo: string
  allDay: boolean
  startDate: string
  endDate: string
  startTime: string
  endTime: string
}

const seoulClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

function clockValue(utc: string) {
  const instant = parseUtc(utc)
  const fraction = new Date(instant).toISOString().slice(19, 23)
  const time = seoulClock.format(instant)
  return fraction === '.000' ? time.replace(/:00$/, '') : time + fraction
}

export function initialDraft(date: string, event?: ScheduleEvent): EventDraft {
  const time = event?.time
  const fields = time && !time.allDay
    ? {
        startDate: seoulDate(parseUtc(time.startsAt)), startTime: clockValue(time.startsAt),
        endDate: seoulDate(parseUtc(time.endsAt)), endTime: clockValue(time.endsAt),
      }
    : {
        startDate: time?.startDate ?? date, endDate: time?.endDate ?? date,
        startTime: '', endTime: '',
      }
  return { title: event?.title ?? '', memo: event?.memo ?? '', allDay: time?.allDay ?? false, ...fields }
}

// 기기 시간대와 무관하게 서울 현지 시각을 UTC로 변환한다.
function toUtc(date: string, time: string) {
  if (!isLocalDate(date) || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?$/.test(time)) return null
  const local = Date.parse(date + 'T' + time + 'Z')
  // 현재 표준시로 시작해 과거의 서울 시차가 다르면 그 차이만큼 보정한다.
  const guess = local - 9 * 3_600_000
  const observed = Date.parse(seoulDate(guess) + 'T' + seoulClock.format(guess) + 'Z')
  const offset = observed - Math.floor(guess / 1000) * 1000
  const instant = local - offset
  if (instant < Date.parse('0001-01-01T00:00:00Z') || seoulDate(instant) !== date ||
      seoulClock.format(instant) !== new Date(local).toISOString().slice(11, 19)) return null
  return new Date(instant).toISOString()
}

type Errors = Partial<Record<keyof EventDraft, string>>

export function validateDraft(draft: EventDraft, original?: ScheduleEvent): { errors: Errors, input?: EventInput } {
  const errors: Errors = {}
  const title = draft.title.trim()
  const { startDate, endDate, allDay, startTime, endTime } = draft
  if (!title || [...title].length > 100) errors.title = '제목은 앞뒤 공백을 제외하고 1~100자로 입력해 주세요.'
  if ([...draft.memo].length > 2000) errors.memo = '메모는 2,000자 이내로 입력해 주세요.'
  if (!isLocalDate(startDate)) errors.startDate = '시작 날짜를 확인해 주세요.'
  if (!isLocalDate(endDate)) errors.endDate = '종료 날짜를 확인해 주세요.'
  if (!errors.startDate && !errors.endDate && startDate > endDate) {
    errors.endDate = '종료 날짜는 시작 날짜와 같거나 그 이후여야 해요.'
  }

  const memo = draft.memo === '' && original?.memo !== '' ? null : draft.memo
  if (allDay) {
    if (Object.keys(errors).length) return { errors }
    return { errors, input: { title, memo, time: { allDay, startDate, endDate } } }
  }

  const startsAt = toUtc(startDate, startTime)
  const endsAt = toUtc(endDate, endTime)
  if (!startsAt && !errors.startDate) errors.startTime = '시작 시간을 확인해 주세요.'
  if (!endsAt && !errors.endDate) errors.endTime = '종료 시간을 확인해 주세요.'
  if (startsAt && endsAt && startsAt >= endsAt && !errors.endDate) {
    errors.endTime = '종료 시각은 시작 시각보다 늦어야 해요.'
  }
  if (!startsAt || !endsAt || Object.keys(errors).length) return { errors }
  return { errors, input: { title, memo, time: { allDay, startsAt, endsAt } } }
}

export function saveArguments({ title, memo, time }: EventInput, original?: ScheduleEvent) {
  return {
    p_title: title, p_memo: memo, p_all_day: time.allDay,
    p_start_date: time.allDay ? time.startDate : null,
    p_end_date: time.allDay ? time.endDate : null,
    p_starts_at: time.allDay ? null : time.startsAt,
    p_ends_at: time.allDay ? null : time.endsAt,
    p_id: original?.id ?? null, expected: original?.version ?? null,
  }
}
