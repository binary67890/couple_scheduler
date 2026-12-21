import EventLoadState from '../components/EventLoadState'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import MultiMonthCalendar from '../components/MultiMonthCalendar'
import { calendarSearch, readCalendarSearch } from '../features/calendar/calendarSearch'
import type { CalendarState } from '../features/calendar/types'
import CalendarToolbar from '../components/CalendarToolbar'
import EmptyState from '../components/EmptyState'
import EventList from '../components/EventList'
import WeekCalendar from '../components/WeekCalendar'
import MonthCalendar from '../components/MonthCalendar'
import {
  goToToday, initialCalendarState, isSelectedDateInRange, returnToSelectedDate, selectCalendarDate,
} from '../features/calendar/calendarRange'
import { getDateSummary } from '../features/calendar/calendarSummary'
import { seoulDate } from '../lib/date'
import { useCalendarData } from '../hooks/useCalendarData'

export default function EventsPage() {
  const { data, refresh, status } = useCalendarData()
  const [params, setParams] = useSearchParams()
  const calendar = useMemo(() => readCalendarSearch(params), [params])
  const selectedDate = calendar?.selectedDate
  const selected = useMemo(() => data && selectedDate
    ? getDateSummary(data.items, selectedDate) : null, [data, selectedDate])
  function setCalendar(next: CalendarState) {
    setParams(calendarSearch(next), { replace: true })
  }
  const calendarSection = useRef<HTMLElement>(null)
  const [today, setToday] = useState(() => seoulDate(Date.now()))
  useEffect(() => {
    const refresh = () => setToday(seoulDate(Date.now()))
    const timer = window.setInterval(refresh, 60_000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  if (!calendar) {
    return <Navigate replace to={calendarSearch(initialCalendarState())} />
  }

  if (!data) return <EventLoadState status={status} onRetry={refresh} />
  if (!selected) return <EventLoadState status="error" onRetry={refresh} />

  const Calendar = {
    week: WeekCalendar, month: MonthCalendar, quarter: MultiMonthCalendar, year: MultiMonthCalendar,
  }[calendar.view]
  const viewLabel = { week: '주간', month: '월간', quarter: '분기', year: '연간' }[calendar.view]
  const unit = { week: '주', month: '달', quarter: '분기', year: '해' }[calendar.view]
  const detailSearch = calendarSearch(calendar)
  const [year, month, day] = calendar.selectedDate.split('-').map(Number)
  const dateLabel = `${year}년 ${month}월 ${day}일`

  return (
    <>
      <h1>우리 일정</h1>
      <Link className="button-primary" to={'new' + detailSearch}>우리 일정 만들기</Link>
      {data.pending.length > 0 && <>
        <h2>취소 요청 중</h2>
        <EventList items={data.pending} memberNames={data.memberNames} detailSearch={detailSearch} emptyMessage="" />
      </>}
      {status === 'empty' && <EmptyState message="다음 약속을 함께 만들어 볼까요?" />}
      <section ref={calendarSection} tabIndex={-1} className="calendar" aria-label={viewLabel + ' 달력'}>
        <CalendarToolbar
          calendar={calendar}
          onChange={setCalendar}
          onToday={() => {
            const next = goToToday(calendar)
            setToday(next.selectedDate)
            setCalendar(next)
          }}
        />
        {!isSelectedDateInRange(calendar) && (
          <div className="calendar-return">
            <span>선택한 {dateLabel}은 지금 보고 있는 {unit}에 없어요.</span>
            <button type="button" onClick={() => {
              setCalendar(returnToSelectedDate(calendar))
              calendarSection.current?.focus()
            }}>
              선택 날짜로 돌아가기
            </button>
          </div>
        )}
        <a className="skip-link" href="#selected-events">선택 날짜 일정으로 건너뛰기</a>
        <Calendar
          calendar={calendar}
          today={today}
          items={data.items}
          onSelect={date => setCalendar(selectCalendarDate(calendar, date))}
        />
      </section>
      <h2 id="selected-events" tabIndex={-1} aria-live="polite">
        선택한 날짜 · {dateLabel} ({selected.total}개)
      </h2>
      <EventList
        detailSearch={detailSearch}
        items={selected.items}
        memberNames={data.memberNames}
        emptyMessage="아직 약속이 없는 날이에요."
      />
      <details className="all-events">
        <summary>전체 일정 ({data.items.length}개)</summary>
        <EventList
          detailSearch={detailSearch}
          items={data.items}
          memberNames={data.memberNames}
          emptyMessage="다음 약속을 함께 만들어 볼까요?"
        />
      </details>
    </>
  )
}
