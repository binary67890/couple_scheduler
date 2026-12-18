import type { LocalDate } from '../lib/date'

interface CalendarDayButtonProps {
  weekly?: boolean
  date: LocalDate
  weekday: string
  today: boolean
  selected: boolean
  total: number
  completed: number
  onSelect: (date: LocalDate) => void
}

export default function CalendarDayButton({
  weekly = false, date, weekday, today, selected, total, completed, onSelect,
}: CalendarDayButtonProps) {
  const [year, month, day] = date.split('-').map(Number)
  const label = `${year}년 ${month}월 ${day}일 ${weekday}요일, 약속 ${total}개, 함께 완료 ${completed}개`

  return (
    <button
      type="button"
      aria-label={label}
      aria-current={today ? 'date' : undefined}
      aria-pressed={selected}
      onClick={() => onSelect(date)}
    >
      {weekly ? <strong>{month}월 {day}일 ({weekday})</strong> :
        <strong>{day}<span className="day-weekday">일 ({weekday})</span></strong>}
      {today && <span>오늘</span>}
      {selected && <span>선택</span>}
      {weekly ? (
        <span>약속 {total}개 · 함께 완료 {completed}개</span>
      ) : (
        <>
          {total > 0 && <span>{total}개</span>}
          {completed > 0 && <span>✓{completed}</span>}
        </>
      )}
    </button>
  )
}
