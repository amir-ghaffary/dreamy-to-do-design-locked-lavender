export const STORAGE_VERSION = 1
export function readStore(key, fallback) {
  const raw = (() => { try { return localStorage.getItem(key) } catch { return null } })()
  if (raw == null) return fallback
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== STORAGE_VERSION) throw new Error('version')
    return parsed.data ?? fallback
  } catch {
    // Never silently destroy unreadable/older data: keep a copy aside first.
    try { if (!localStorage.getItem(`${key}__corrupt_backup`)) localStorage.setItem(`${key}__corrupt_backup`, raw) } catch {}
    return fallback
  }
}
export function writeStore(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ version: STORAGE_VERSION, data })); return true } catch (error) { console.warn(`Could not save ${key}`, error); return false }
}
export function tehranDay(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

const PERSIAN_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
const PERSIAN_SHORT_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const ENGLISH_WEEKDAY_INDEX = { Saturday: 0, Sunday: 1, Monday: 2, Tuesday: 3, Wednesday: 4, Thursday: 5, Friday: 6 }

export function tehranCalendarInfo(date = new Date()) {
  const weekday = new Intl.DateTimeFormat('en-US-u-ca-persian', { timeZone: 'Asia/Tehran', weekday: 'long' }).format(date)
  const weekdayIndex = ENGLISH_WEEKDAY_INDEX[weekday]
  const dateKey = tehranDay(date)
  const weekdayFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const timeFormatter = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
  const noon = new Date(`${dateKey}T12:00:00Z`)
  const week = PERSIAN_SHORT_WEEKDAYS.map((label, index) => {
    const day = new Date(noon)
    day.setUTCDate(day.getUTCDate() + index - weekdayIndex)
    return { label, weekday: PERSIAN_WEEKDAYS[index], dateKey: day.toISOString().slice(0, 10), isToday: index === weekdayIndex }
  })
  return { dateKey, weekday, weekdayIndex, week, dateLabel: weekdayFormatter.format(date), timeLabel: timeFormatter.format(date) }
}
