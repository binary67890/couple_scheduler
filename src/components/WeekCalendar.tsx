import type { ComponentProps } from 'react'
import { getDatesInRange } from '../features/calendar/calendarDates'
import { getCalendarRange } from '../features/calendar/calendarRange'
import { getDateSummary, getPeriodSummary } from '../features/calendar/calendarSummary'
import CalendarDayButton from './CalendarDayButton'
import EventDateTime from './EventDateTime'
import type MonthCalendar from './MonthCalendar'

type WeekCalendarProps = ComponentProps<typeof MonthCalendar>

const weekdays = ['일', '월', '화', '수', '목', '금', '토']

export default function WeekCalendar({ calendar, today, items, onSelect }: WeekCalendarProps) {
  const range = getCalendarRange('week', calendar.referenceDate)
  const week = getPeriodSummary(items, range)

  return (
    <>
      <p className="calendar-key">
        주간 약속 {week.total}개 · ✓ 함께 마친 약속 {week.completed}개
      </p>
      {week.invalidEventIds.length > 0 && (
        <p role="status">일부 약속의 날짜 정보를 표시할 수 없어요.</p>
      )}
      <div className="week-days">
        {getDatesInRange(range).map((date, index) => {
          const day = getDateSummary(week.items, date)
          return (
            <section key={date} aria-labelledby={`day-${date}`}>
              <h3 id={`day-${date}`}>
                <CalendarDayButton
                  weekly
                  date={date}
                  weekday={weekdays[index]}
                  today={date === today}
                  selected={date === calendar.selectedDate}
                  total={day.total}
                  completed={day.completed}
                  onSelect={onSelect}
                />
              </h3>
              {day.total === 0 ? (
                <p>아직 약속이 없는 날이에요.</p>
              ) : (
                <ul>
                  {day.items.map(({ event, completion }) => (
                    <li key={event.id}>
                      <strong>{event.title}</strong>
                      {completion.status === 'complete' && <span>✓ 함께 완료</span>}
                      {event.time.allDay ? <p>종일</p> : <EventDateTime time={event.time} />}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
