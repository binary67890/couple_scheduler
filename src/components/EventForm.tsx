import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { calendarSearch, readCalendarSearch } from '../features/calendar/calendarSearch'
import { initialDraft, validateDraft, type EventDraft } from '../features/events/eventForm'
import { useEventMutation } from '../features/events/useEventMutation'
import type { ScheduleEvent } from '../features/events/types'
import { seoulDate } from '../lib/date'

export default function EventForm({ original }: { original?: ScheduleEvent }) {
  const [params] = useSearchParams()
  const calendar = readCalendarSearch(params)
  const search = calendar ? calendarSearch(calendar) : params.get('from') === 'records' ? '?from=records' : ''
  const back = original ? '/events/' + original.id + search : '/events' + search
  const navigate = useNavigate()
  const [draft, setDraft] = useState(() => initialDraft(calendar?.selectedDate ?? seoulDate(Date.now()), original))
  const [attempted, setAttempted] = useState(false)
  const { busy, error, submit } = useEventMutation()
  const { input, errors } = validateDraft(draft, original)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setAttempted(true)
    if (!input) {
      const first = Object.keys(errors)[0]
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const id = await submit({ kind: 'save', input, original })
    if (id) navigate('/events/' + id + search, { replace: true })
  }

  function field(name: Exclude<keyof EventDraft, 'allDay'>, label: string, type: 'text' | 'date' | 'time' | 'textarea') {
    const message = attempted && errors[name]
    const props = {
      id: name, name, className: 'text-field', value: draft[name],
      'aria-invalid': !!message, 'aria-describedby': message ? name + '-error' : undefined,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = e.target.value
        setDraft(previous => ({ ...previous, [name]: value }))
      },
    }
    return (
      <div className="event-field">
        <label htmlFor={name}>{label}</label>
        {type === 'textarea' ? <textarea {...props} rows={4} /> :
          <input {...props} required type={type} step={type === 'time' ? 'any' : undefined} />}
        {message && <span id={name + '-error'} role="alert">{message}</span>}
      </div>
    )
  }

  return (
    <form className="event-form" noValidate onSubmit={save} aria-busy={busy}>
      <fieldset disabled={busy}>
        <legend>서울 시간 기준 · 메모는 선택 사항이에요.</legend>
        {field('title', '제목 (최대 100자)', 'text')}
        <label className="event-all-day">
          <input type="checkbox" checked={draft.allDay}
            onChange={e => setDraft({ ...draft, allDay: e.target.checked })} />
          종일
        </label>
        <div className="event-period">
          {field('startDate', '시작 날짜', 'date')}
          {!draft.allDay && field('startTime', '시작 시간', 'time')}
        </div>
        <div className="event-period">
          {field('endDate', draft.allDay ? '종료 날짜 (당일 포함)' : '종료 날짜', 'date')}
          {!draft.allDay && field('endTime', '종료 시간', 'time')}
        </div>
        {field('memo', '메모 (최대 2,000자)', 'textarea')}
      </fieldset>
      {original && <p className="event-warning">
        내용을 변경하면 두 사람의 완료 확인이 초기화돼요. 그대로 저장하면 확인이 유지돼요.
      </p>}
      {error && <div role="alert">
        {error} <Link to={back} target="_blank" rel="noopener noreferrer">새 탭에서 확인하기</Link>
      </div>}
      <div className="home-actions">
        <button type="submit" className="button-primary" disabled={busy}>
          {busy ? '저장 중…' : original ? '수정 내용 저장' : '일정 저장'}
        </button>
        {!busy && <Link to={back}>저장하지 않고 돌아가기</Link>}
      </div>
    </form>
  )
}
