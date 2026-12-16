// 별칭은 용도를 나타낸다. 외부에서 들어온 값은 실제 날짜인지 따로 검사한다.
export type LocalDate = string
export type UtcDateTime = string

export function isLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(value + 'T00:00:00Z')
  // 2월 30일처럼 다음 달로 자동 보정된 값도 거부한다.
  return Number.isFinite(date.getTime()) && toDateString(date) === value
}

export function toDateString(date: Date): LocalDate {
  const iso = date.toISOString()
  if (iso.startsWith('0000') || iso[0] === '+' || iso[0] === '-') {
    throw new RangeError('지원하는 연도는 0001~9999입니다.')
  }
  return iso.slice(0, 10)
}

// 날짜만 계산할 때는 UTC 필드만 사용해 기기 시간대의 영향을 피한다.
export function parseDate(value: LocalDate): Date {
  if (!isLocalDate(value)) throw new RangeError('유효하지 않은 날짜입니다.')
  return new Date(value + 'T00:00:00Z')
}

export function addDays(value: LocalDate, days: number): LocalDate {
  const date = parseDate(value)
  date.setUTCDate(date.getUTCDate() + days)
  return toDateString(date)
}

export function parseUtc(value: UtcDateTime): number {
  const pattern = /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,3})?Z$/
  if (!pattern.test(value) || !isLocalDate(value.slice(0, 10))) {
    throw new RangeError('UTC 시각은 유효한 ISO 날짜와 Z가 필요합니다.')
  }
  return Date.parse(value)
}

// 현재 시제품의 공간 시간대만 지원한다.
const seoul = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function seoulDate(instant: number): LocalDate {
  const parts = seoul.formatToParts(instant)
  const year = parts.find(part => part.type === 'year')!.value.padStart(4, '0')
  const month = parts.find(part => part.type === 'month')!.value
  const day = parts.find(part => part.type === 'day')!.value
  return [year, month, day].join('-')
}
