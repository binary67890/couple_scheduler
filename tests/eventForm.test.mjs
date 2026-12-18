import test from 'node:test'
import assert from 'node:assert/strict'
import { initialDraft, saveArguments, validateDraft } from '../src/features/events/eventForm.ts'

const draft = {
  ...initialDraft('2028-02-29'), title: '  예시 약속  ', startTime: '09:00', endTime: '10:00',
}

test('제목과 메모의 경계는 유니코드 문자 수로 확인한다', () => {
  for (const title of ['  ', '🌱'.repeat(101)]) {
    assert.ok(validateDraft({ ...draft, title }).errors.title)
  }
  assert.ok(validateDraft({ ...draft, memo: '가'.repeat(2001) }).errors.memo)
  assert.ok(validateDraft({ ...draft, title: '🌱'.repeat(100), memo: '가'.repeat(2000) }).input)
})

test('잘못된 날짜, 누락된 시간과 역순 범위를 거부한다', () => {
  for (const patch of [{ startDate: '2026-02-29' }, { endDate: '' }, { startTime: '' },
    { endTime: '24:00' }, { endTime: '09:00' }, { endTime: '08:59' },
    { allDay: true, endDate: '2028-02-28' }]) {
    assert.equal(validateDraft({ ...draft, ...patch }).input, undefined)
  }
})

test('종일 일정은 종료일을 포함하며 숨겨진 시간은 전송하지 않는다', () => {
  for (const endDate of ['2028-02-29', '2028-03-02']) {
    const { input } = validateDraft({ ...draft, allDay: true, endDate })
    const args = saveArguments(input)
    assert.equal(args.p_end_date, endDate)
    assert.equal(args.p_starts_at, null)
    assert.equal(args.p_ends_at, null)
    assert.equal(args.p_title, '예시 약속')
    assert.equal(args.p_memo, null)
    assert.equal(args.p_id, null)
  }
})

test('서울 자정과 연도 경계를 UTC로 변환한다', () => {
  const { input } = validateDraft({ ...draft, startDate: '2026-12-31', startTime: '23:59',
    endDate: '2027-01-01', endTime: '00:00' })
  assert.deepEqual(input.time, { allDay: false, startsAt: '2026-12-31T14:59:00.000Z', endsAt: '2026-12-31T15:00:00.000Z' })
  assert.equal(saveArguments(input).p_start_date, null)
})

test('동일 저장 시 초와 밀리초, 메모, 편집 시작 버전을 유지하고 사용자 ID를 보내지 않는다', () => {
  const time = { allDay: false, startsAt: '2027-01-01T18:30:00.000Z', endsAt: '2027-01-01T19:45:33.123Z' }
  for (const memo of [null, '', '  메모\n']) {
    const event = { time, memo, title: '예시', id: 'test', version: 5 }
    const form = initialDraft('', event)
    assert.equal(form.startDate, '2027-01-02')
    assert.equal(form.startTime, '03:30')
    const { input } = validateDraft(form, event)
    assert.deepEqual(input, { title: event.title, memo, time })
    const args = saveArguments(input, event)
    assert.equal(args.expected, 5)
    assert.equal(args.p_id, 'test')
    assert.equal('user_id' in args, false)
  }
})
