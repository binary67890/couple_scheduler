import test from 'node:test'
import assert from 'node:assert/strict'
import { getMonthsInRange, getDatesInRange } from '../src/features/calendar/calendarDates.ts'
import {
  changeCalendarView, getCalendarRange, moveCalendarPeriod, returnToSelectedDate,
} from '../src/features/calendar/calendarRange.ts'
import { calendarSearch, readCalendarSearch } from '../src/features/calendar/calendarSearch.ts'
import { getDateSummary, getPeriodSummary } from '../src/features/calendar/calendarSummary.ts'
import { getMockEventList, getMockEventDetail } from '../src/mocks/eventData.ts'

const selectedDate = '2026-12-16'
const state = { view: 'month', referenceDate: selectedDate, selectedDate }
const { items } = getMockEventList()

for (const view of ['week', 'month', 'quarter', 'year']) {
  test(view + ' 기간 이동과 상세 복귀 후 선택일 유지', () => {
    const current = changeCalendarView(state, view)
    const next = moveCalendarPeriod(current, 'next')
    assert.notEqual(next.referenceDate, selectedDate)
    assert.equal(next.selectedDate, selectedDate)
    const restored = readCalendarSearch(new URLSearchParams(calendarSearch(next)))
    assert.deepEqual(restored, next)
    assert.deepEqual(returnToSelectedDate(restored), current)
    assert.deepEqual(changeCalendarView(restored, 'month'), state)
  })
}

test('분기 시작 월과 연도 경계', () => {
  let quarter = changeCalendarView(state, 'quarter')
  for (const start of ['2026-10', '2027-01', '2027-04', '2027-07', '2027-10']) {
    const months = getMonthsInRange(getCalendarRange('quarter', quarter.referenceDate))
    assert.equal(months.length, 3)
    assert.equal(months[0], start + '-01')
    quarter = moveCalendarPeriod(quarter, 'next')
  }
})

test('연간 집계는 활성 일정 하나당 한 번, 다음 해에 걸친 일정 포함', () => {
  const range = getCalendarRange('year', selectedDate)
  assert.equal(getMonthsInRange(range).length, 12)
  const summary = getPeriodSummary([...items, ...items], range)
  assert.equal(summary.total, 11)
  assert.equal(summary.completed, 3)
  const next = getPeriodSummary(items, getCalendarRange('year', '2027-01-01'))
  assert.deepEqual(next.items.map(item => item.event.id), ['8'])
})

test('종일 종료일 포함, 서울 자정 종료일 제외', () => {
  const ids = date => getDateSummary(items, date).items.map(item => item.event.id)
  assert.deepEqual(ids('2026-12-18'), ['5', '6'])
  assert.deepEqual(ids('2026-12-19'), ['6', '13'])
  assert.deepEqual(ids('2026-12-20'), ['10'])
})

test('윤년과 유효하지 않은 복귀 주소', () => {
  assert.equal(getDatesInRange(getCalendarRange('year', '2028-02-29')).length, 366)
  for (const overrides of [{ view: 'bad' }, { selectedDate: '2100-02-29' },
    { referenceDate: '2026-02-29' }, { view: 'year', selectedDate: '9999-01-01' }]) {
    assert.equal(readCalendarSearch(new URLSearchParams({ ...state, ...overrides })), null)
  }
})

test('가상 사용자 전환 시 다른 공간과 휴지통 제외', () => {
  for (const [user, space] of [['a', '1'], ['d', '2'], ['f', '3'], ['a', '1']]) {
    const data = getMockEventList('user-' + user)
    assert.ok(data.items.length > 0)
    assert.ok(data.items.every(({ event }) => event.spaceId === 'space-' + space))
  }
  for (const id of ['9', '11', '12']) assert.equal(getMockEventDetail(id), null)
})
