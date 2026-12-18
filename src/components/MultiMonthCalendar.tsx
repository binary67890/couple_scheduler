import MonthCalendar, { type MonthCalendarProps } from './MonthCalendar'
import { getMonthsInRange } from '../features/calendar/calendarDates'
import { getCalendarRange } from '../features/calendar/calendarRange'
import { getPeriodSummary } from '../features/calendar/calendarSummary'

export default function MultiMonthCalendar({ calendar, items, today, onSelect }: MonthCalendarProps) {
  const range = getCalendarRange(calendar.view, calendar.referenceDate)
  const summary = getPeriodSummary(items, range)

  return (
    <>
      <p className="calendar-key" aria-live="polite">
        전체 약속 {summary.total}개 · ✓ 함께 마친 약속 {summary.completed}개
      </p>
      {summary.invalidEventIds.length > 0 && (
        <p role="status">일부 약속의 날짜 정보를 표시할 수 없어요.</p>
      )}
      <div className="calendar-months">
        {getMonthsInRange(range).map(month => (
          <section key={month} aria-labelledby={'month-' + month}>
            <h3 id={'month-' + month}>{Number(month.slice(5, 7))}월</h3>
            <MonthCalendar
              calendar={{ ...calendar, referenceDate: month }}
              today={today}
              items={summary.items}
              onSelect={onSelect}
            />
            <a className="skip-link" href="#selected-events">선택 날짜 일정으로 건너뛰기</a>
          </section>
        ))}
      </div>
    </>
  )
}
