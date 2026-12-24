import moment from 'jalali-moment'

// Persian weekday index: 0=شنبه … 6=جمعه. JS/moment day(): 0=Sunday … 6=Saturday.
export const PERSIAN_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
const PERSIAN_TO_JS_DAY = [6, 0, 1, 2, 3, 4, 5]
export const REPEAT_OPTIONS = [
  { value: 'none', label: 'بدون تکرار' },
  { value: 'daily', label: 'روزانه' },
  { value: 'weekly', label: 'هفتگی' },
  { value: 'monthly', label: 'ماهانه' },
  { value: 'weekdays', label: 'روزهای مشخص هفته' },
]
export const REPEAT_LABELS = Object.fromEntries(REPEAT_OPTIONS.map(o => [o.value, o.label]))

// Normalize Persian/Arabic text so search finds «می‌خوام» with «ميخوام», ۱۲۳ with 123, etc.
export function normalizeFa(value = '') {
  return String(value)
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[ؤ]/g, 'و')
    .replace(/[إأآ]/g, 'ا')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[\u064B-\u0652\u0640]/g, '') // diacritics + tatweel
    .replace(/[\u200C\u200D]/g, '') // ZWNJ/ZWJ
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('fa')
}

export function parseTags(input = '') {
  const seen = new Set()
  const tags = []
  for (const raw of String(input).split(/[,،\s]+/)) {
    const tag = raw.replace(/^#+/, '').trim().slice(0, 24)
    const key = normalizeFa(tag)
    if (!tag || seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
    if (tags.length >= 6) break
  }
  return tags
}

export function normalizeTask(task, index = 0) {
  const repeat = REPEAT_LABELS[task?.repeat] ? task.repeat : 'none'
  return {
    ...task,
    id: task?.id || `legacy-${index}-${task?.createdAt || task?.title || index}`,
    title: String(task?.title || ''),
    tag: task?.tag || 'امروز',
    done: Boolean(task?.done),
    priority: Boolean(task?.priority),
    repeat,
    repeatDays: Array.isArray(task?.repeatDays)
      ? [...new Set(task.repeatDays.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
      : [],
    tags: Array.isArray(task?.tags) ? parseTags(task.tags.join(' ')) : [],
    reminderAt: typeof task?.reminderAt === 'string' ? task.reminderAt : null,
    reminderNotifiedAt: typeof task?.reminderNotifiedAt === 'string' ? task.reminderNotifiedAt : null,
  }
}

const JALALI_FORMAT = 'jYYYY-jM-jD'
export const jalaliToday = () => moment().locale('fa').startOf('day')

// Next occurrence after completing a repeating task. Base is the later of
// today and the task's own due date, so finishing early never pulls the
// next occurrence closer than its schedule.
export function nextOccurrence(task, today = jalaliToday()) {
  if (!task || task.repeat === 'none' || !REPEAT_LABELS[task.repeat]) return null
  let base = today.clone()
  if (task.dueDate) {
    const due = moment(task.dueDate, JALALI_FORMAT).locale('fa').startOf('day')
    if (due.isValid() && due.isAfter(base)) base = due
  }
  let next
  if (task.repeat === 'daily') next = base.clone().add(1, 'day')
  else if (task.repeat === 'weekly') next = base.clone().add(7, 'day')
  else if (task.repeat === 'monthly') next = base.clone().add(1, 'jMonth')
  else if (task.repeat === 'weekdays') {
    const days = (task.repeatDays || []).map(d => PERSIAN_TO_JS_DAY[d])
    if (!days.length) return null
    next = base.clone().add(1, 'day')
    while (!days.includes(next.day())) next.add(1, 'day')
  }
  if (!next) return null
  const diff = next.diff(today, 'day')
  const label = diff === 1 ? 'فردا'
    : diff === 7 ? 'هفتهٔ بعد'
    : diff > 1 && diff < 7 ? PERSIAN_WEEKDAYS[(next.day() + 1) % 7]
    : next.format('jD jMMMM')
  return { dueDate: next.format(JALALI_FORMAT), tag: label }
}

// Reminder preset -> ISO timestamp (local time of the device).
export function reminderTimeFor(preset, now = new Date()) {
  const at = (dayOffset, hour, minute = 0) => {
    const d = new Date(now)
    d.setDate(d.getDate() + dayOffset)
    d.setHours(hour, minute, 0, 0)
    return d
  }
  if (preset === 'hour') return new Date(now.getTime() + 60 * 60 * 1000).toISOString()
  if (preset === 'tonight') {
    const tonight = at(0, 21)
    return (tonight > now ? tonight : at(1, 21)).toISOString()
  }
  if (preset === 'tomorrow') return at(1, 9).toISOString()
  return null
}

export function formatReminder(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('fa-IR', { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
}

export function taskMatchesSearch(task, query) {
  const q = normalizeFa(query)
  if (!q) return true
  const haystack = normalizeFa([task.title, ...(task.tags || [])].join(' '))
  return q.split(' ').every(word => haystack.includes(word))
}
