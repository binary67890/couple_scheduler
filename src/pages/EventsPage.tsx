import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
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
import { getMockEventList } from '../mocks/eventData'

export default function EventsPage() {
  const [calendar, setCalendar] = useState(() => initialCalendarState())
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

  const data = getMockEventList()
  if (data.status !== 'connected') {
    return (
      <>
        <h1>우리 일정</h1>
        <EmptyState message={data.status === 'unconnected'
          ? '아직 연결된 부부 공간이 없어요.'
          : '일정 정보를 불러올 수 없어요.'} />
      </>
    )
  }

  const weekly = calendar.view === 'week'
  const Calendar = weekly ? WeekCalendar : MonthCalendar
  const selected = getDateSummary(data.items, calendar.selectedDate)
  const [year, month, day] = calendar.selectedDate.split('-').map(Number)
  const dateLabel = `${year}년 ${month}월 ${day}일`

  return (
    <>
      <h1>우리 일정</h1>
      <p>{data.viewer}의 예시 일정입니다. 실제 일정은 저장되지 않습니다.</p>
      <Link to="new">일정 등록 화면 보기</Link>
      <section ref={calendarSection} tabIndex={-1} className="calendar" aria-label={weekly ? '주간 달력' : '월간 달력'}>
        <CalendarToolbar
          calendar={calendar}
          onChange={setCalendar}
          onToday={() => {
            const next = goToToday(calendar)
            setToday(next.selectedDate)
            setCalendar(next)
          }}
        />
        <a className="skip-link" href="#selected-events">선택 날짜 일정으로 건너뛰기</a>
        <Calendar
          calendar={calendar}
          today={today}
          items={data.items}
          onSelect={date => setCalendar(selectCalendarDate(calendar, date))}
        />
        {!isSelectedDateInRange(calendar) && (
          <div className="calendar-return">
            <span>선택한 {dateLabel}은 지금 보고 있는 {weekly ? '주' : '달'}에 없어요.</span>
            <button type="button" onClick={() => {
              setCalendar(returnToSelectedDate(calendar))
              calendarSection.current?.focus()
            }}>
              선택 날짜로 돌아가기
            </button>
          </div>
        )}
      </section>
      <h2 id="selected-events" tabIndex={-1} aria-live="polite">
        선택한 날짜 · {dateLabel} ({selected.total}개)
      </h2>
      <EventList
        items={selected.items}
        memberNames={data.memberNames}
        emptyMessage="아직 약속이 없는 날이에요."
      />
      <details className="all-events">
        <summary>전체 일정 ({data.items.length}개)</summary>
        <EventList
          items={data.items}
          memberNames={data.memberNames}
          emptyMessage="다음 약속을 함께 만들어 볼까요?"
        />
      </details>
    </>
  )
}
