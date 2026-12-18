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
  const options = views.map(([view, label]) => ({
    view, label,
    target: availablePeriod(() => {
      const target = changeCalendarView(calendar, view)
      getCalendarRange(view, target.referenceDate)
      return target
    }),
  }))
  const unit = { week: '주', month: '달', quarter: '분기', year: '해' }[calendar.view]

  return (
    <>
      <div className="calendar-views" role="group" aria-label="달력 보기">
        {options.map(({ view, label, target }) => {
          const active = calendar.view === view
          const unavailable = !target
          return (
            <button
              key={view}
              type="button"
              disabled={unavailable}
              aria-describedby={unavailable ? 'period-limit' : undefined}
              aria-pressed={active}
              onClick={() => {
                if (!active && target) onChange(target)
              }}
            >
              {label}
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
      {(!previous || !next || options.some(option => !option.target)) && (
        <p id="period-limit">지원하는 날짜 범위를 벗어나는 기간은 볼 수 없어요.</p>
      )}
    </>
  )
}
