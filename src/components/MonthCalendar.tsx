import CalendarDayButton from './CalendarDayButton'
import { getMonthCalendarCells } from '../features/calendar/calendarDates'
import { getDateSummary, getPeriodSummary } from '../features/calendar/calendarSummary'
import { getCalendarRange } from '../features/calendar/calendarRange'
import type { CalendarState } from '../features/calendar/types'
import type { LocalDate } from '../lib/date'
import type { EventCardProps } from './EventCard'

export interface MonthCalendarProps {
  calendar: CalendarState
  today: LocalDate
  items: readonly Pick<EventCardProps, 'event' | 'completion'>[]
  onSelect: (date: LocalDate) => void
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토']

export default function MonthCalendar({ calendar, today, items, onSelect }: MonthCalendarProps) {
  const { referenceDate, selectedDate } = calendar
  const cells = getMonthCalendarCells(referenceDate)
  const month = getPeriodSummary(items, getCalendarRange('month', referenceDate))

  return (
    <>
      <p className="calendar-key">
        이번 달 약속 {month.total}개 · ✓ 함께 마친 약속 {month.completed}개
      </p>
      {month.invalidEventIds.length > 0 && (
        <p role="status">일부 약속의 날짜 정보를 표시할 수 없어요.</p>
      )}
      <div className="month-grid">
        {weekdays.map(day => <span className="weekday" key={day}>{day}</span>)}
        {cells.map((date, index) => {
          if (!date) return <span key={index} aria-hidden="true" />
          const { total, completed } = getDateSummary(month.items, date)
          return (
            <CalendarDayButton
              key={date}
              date={date}
              weekday={weekdays[index % 7]}
              today={date === today}
              selected={date === selectedDate}
              total={total}
              completed={completed}
              onSelect={onSelect}
            />
          )
        })}
      </div>
    </>
  )
}
