import moment from 'jalali-moment'

// Calendar events: stored in localStorage under 'dreamy_events' with the same
// versioned envelope as tasks. Dates are Jalali keys 'jYYYY-jM-jD' (same shape
// as task dueDate); time is an optional local 'HH:mm' string.
export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
export const EVENT_REMINDER_OPTIONS = [
  { value: 'none', label: 'بدون یادآوری' },
  { value: 'same-day', label: 'همان روز، ساعت ۹ صبح' },
  { value: 'day-before', label: 'یک روز قبل، ساعت ۹ صبح' },
  { value: 'hour-before', label: 'یک ساعت قبل از رویداد' },
]
export const EVENT_REMINDER_LABELS = Object.fromEntries(EVENT_REMINDER_OPTIONS.map(o => [o.value, o.label]))

const JALALI_FORMAT = 'jYYYY-jM-jD'
export const toFaDigits = value => String(value).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])

export function jalaliKey(year, month, day) {
  return `${year}-${month}-${day}`
}

export function parseJalaliKey(key) {
  const match = /^(\d{3,4})-(\d{1,2})-(\d{1,2})$/.exec(String(key || ''))
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  if (month < 1 || month > 12 || day < 1 || day > daysInJalaliMonth(year, month)) return null
  return { year, month, day }
}

export function daysInJalaliMonth(year, month) {
  return moment(jalaliKey(year, month, 1), JALALI_FORMAT).jDaysInMonth()
}

export const jalaliTodayKey = (now = new Date()) => moment(now).locale('fa').format(JALALI_FORMAT)

// Local Date for the event start. Without a time, 09:00 is assumed so sorting
// and the «یک ساعت قبل» reminder still behave sensibly.
export function eventDateTime(event) {
  const parts = parseJalaliKey(event?.date)
  if (!parts) return null
  const time = /^\d{2}:\d{2}$/.test(event?.time || '') ? event.time : '09:00'
  const at = moment(`${event.date} ${time}`, `${JALALI_FORMAT} HH:mm`)
  return at.isValid() ? at.toDate() : null
}

// Reminder preset -> ISO timestamp (device local time), or null.
export function eventReminderAt(event) {
  if (!event || !EVENT_REMINDER_LABELS[event.reminder] || event.reminder === 'none') return null
  const start = eventDateTime(event)
  if (!start) return null
  const at = new Date(start)
  if (event.reminder === 'hour-before') {
    at.setTime(at.getTime() - 60 * 60 * 1000)
  } else {
    if (event.reminder === 'day-before') at.setDate(at.getDate() - 1)
    at.setHours(9, 0, 0, 0)
  }
  return at.toISOString()
}

export function normalizeEvent(event, index = 0) {
  const date = parseJalaliKey(event?.date) ? event.date : jalaliTodayKey()
  const reminder = EVENT_REMINDER_LABELS[event?.reminder] ? event.reminder : 'none'
  const normalized = {
    id: event?.id || `event-legacy-${index}-${event?.createdAt || event?.title || index}`,
    title: String(event?.title || ''),
    date,
    time: /^\d{2}:\d{2}$/.test(event?.time || '') ? event.time : '',
    note: String(event?.note || ''),
    reminder,
    reminderAt: typeof event?.reminderAt === 'string' ? event.reminderAt : null,
    reminderNotifiedAt: typeof event?.reminderNotifiedAt === 'string' ? event.reminderNotifiedAt : null,
    createdAt: event?.createdAt || null,
  }
  // Recompute a missing reminder timestamp from the preset so imported or
  // older events still remind; an explicitly dismissed reminder (preset
  // 'none') stays dismissed.
  if (reminder !== 'none' && !normalized.reminderAt) normalized.reminderAt = eventReminderAt(normalized)
  return normalized
}

const byStart = (a, b) => (eventDateTime(a)?.getTime() ?? 0) - (eventDateTime(b)?.getTime() ?? 0)

// Upcoming = today (Jalali) or later, soonest first. Past events are kept
// separately so the «رویدادهای پیش رو» box stays clean.
export function upcomingEvents(events, now = new Date()) {
  const today = jalaliTodayKey(now)
  const todayMoment = moment(today, JALALI_FORMAT).startOf('day')
  return (events || [])
    .filter(event => parseJalaliKey(event?.date) && !moment(event.date, JALALI_FORMAT).startOf('day').isBefore(todayMoment))
    .sort(byStart)
}

export function pastEvents(events, now = new Date()) {
  const todayMoment = moment(jalaliTodayKey(now), JALALI_FORMAT).startOf('day')
  return (events || [])
    .filter(event => parseJalaliKey(event?.date) && moment(event.date, JALALI_FORMAT).startOf('day').isBefore(todayMoment))
    .sort((a, b) => byStart(b, a))
}

export function formatEventDate(event) {
  if (!parseJalaliKey(event?.date)) return ''
  return toFaDigits(moment(event.date, JALALI_FORMAT).locale('fa').format('dddd jD jMMMM jYYYY'))
}

export function formatEventTime(event) {
  return event?.time ? `ساعت ${toFaDigits(event.time)}` : ''
}
