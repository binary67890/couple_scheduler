import { formatCalendarPeriod } from '../features/calendar/calendarDates'
import { changeCalendarView, getCalendarRange, moveCalendarPeriod } from '../features/calendar/calendarRange'
import type { CalendarState } from '../features/calendar/types'

const views = [
  ['week', '주간'], ['month', '월간'], ['quarter', '분기'], ['year', '연간'],
] as const

interface CalendarToolbarProps {
  calendar: CalendarState
  onChange: (next: CalendarState) => void
  onToday: () => void
}

function availablePeriod(calculate: () => CalendarState) {
  try {
    return calculate()
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}

export default function CalendarToolbar({ calendar, onChange, onToday }: CalendarToolbarProps) {
  const previous = availablePeriod(() => moveCalendarPeriod(calendar, 'previous'))
  const next = availablePeriod(() => moveCalendarPeriod(calendar, 'next'))
  const alternative = availablePeriod(() => {
    const target = changeCalendarView(calendar, calendar.view === 'month' ? 'week' : 'month')
    // 선택일은 유효해도 전환할 주나 달의 양 끝이 지원 범위를 벗어날 수 있다.
    getCalendarRange(target.view, target.referenceDate)
    return target
  })
  const unit = { week: '주', month: '달', quarter: '분기', year: '해' }[calendar.view]

  return (
    <>
      <div className="calendar-views" role="group" aria-label="달력 보기">
        {views.map(([view, label]) => {
          const planned = view === 'quarter' || view === 'year'
          const active = calendar.view === view
          const unavailable = !planned && !active && !alternative
          return (
            <button
              key={view}
              type="button"
              disabled={planned || unavailable}
              aria-describedby={unavailable ? 'period-limit' : undefined}
              aria-pressed={active}
              onClick={() => {
                if (alternative?.view === view) onChange(alternative)
              }}
            >
              {label}
              {planned && <small> (예정)</small>}
            </button>
          )
        })}
      </div>
      <div className="calendar-toolbar">
        <h2 aria-live="polite">{formatCalendarPeriod(calendar.view, calendar.referenceDate)}</h2>
        <div className="calendar-actions">
          <button
            type="button"
            disabled={!previous}
            aria-describedby={!previous ? 'period-limit' : undefined}
            onClick={() => previous && onChange(previous)}
          >
            이전 {unit}
          </button>
          <button type="button" onClick={onToday}>오늘</button>
          <button
            type="button"
            disabled={!next}
            aria-describedby={!next ? 'period-limit' : undefined}
            onClick={() => next && onChange(next)}
          >
            다음 {unit}
          </button>
        </div>
      </div>
      {(!previous || !next || !alternative) && (
        <p id="period-limit">지원하는 날짜 범위를 벗어나는 기간은 볼 수 없어요.</p>
      )}
    </>
  )
}
