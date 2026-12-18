import test from 'node:test'
import assert from 'node:assert/strict'
import { getCompletionSummary, isCompletedRecord } from '../src/features/events/completion.ts'
import { getDateSummary } from '../src/features/calendar/calendarSummary.ts'
import { mockSpaceMembers } from '../src/mocks/spaces.ts'
import { mockConfirmations } from '../src/mocks/confirmations.ts'
import { mockEvents } from '../src/mocks/events.ts'

const source = mockEvents.find(event => event.id === '1')
const summarize = event => getCompletionSummary(event, mockSpaceMembers, mockConfirmations)

test('휴지통에서는 확인을 유지하고 복원하면 공동 완료 기록과 달력에 다시 나타난다', () => {
  for (const status of ['trashed', 'active']) {
    const event = { ...source, status }
    const completion = summarize(event)
    assert.equal(completion.status, 'complete')
    assert.equal(isCompletedRecord(event, mockSpaceMembers, mockConfirmations), status === 'active')
    assert.equal(getDateSummary([{ event, completion }], '2026-12-16').total, status === 'active' ? 1 : 0)
  }
})

test('취소 기록과 복사본은 원본의 확인을 완료 판정에 사용하지 않는다', () => {
  const cancelled = { ...source, status: 'cancelled' }
  assert.equal(summarize(cancelled).status, 'none')
  assert.equal(summarize({ ...source, id: 'copy' }).status, 'none')
  assert.equal(isCompletedRecord(cancelled, mockSpaceMembers, mockConfirmations), false)
})
