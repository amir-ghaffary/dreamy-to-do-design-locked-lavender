import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import moment from 'jalali-moment'
import { ChevronRight, ChevronLeft, CalendarDays, Sparkles, Plus, Pencil, Trash2, Bell, ArrowRight, CalendarPlus, Clock3 } from 'lucide-react'
import {
  JALALI_MONTHS, EVENT_REMINDER_OPTIONS, EVENT_REMINDER_LABELS,
  jalaliKey, parseJalaliKey, daysInJalaliMonth, jalaliTodayKey,
  eventReminderAt, upcomingEvents, pastEvents,
  formatEventDate, formatEventTime, toFaDigits,
} from '../utils/eventUtils.js'
import { formatReminder } from '../utils/taskUtils.js'

const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

function EventRow({ event, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  return <div className="event-item">
    <span className="event-dot" aria-hidden="true"/>
    <div className="event-copy">
      <b>{event.title}</b>
      <span>{formatEventDate(event)}{event.time ? ` · ${formatEventTime(event)}` : ''}</span>
      {event.note && <small>{event.note}</small>}
      {event.reminder !== 'none' && event.reminderAt && new Date(event.reminderAt) > new Date() &&
        <span className="reminder-chip"><Bell size={11}/>{EVENT_REMINDER_LABELS[event.reminder]} · {formatReminder(event.reminderAt)}</span>}
    </div>
    {confirming
      ? <span className="event-confirm">
          <span>حذف شود؟</span>
          <button type="button" className="event-confirm-yes" onClick={() => onDelete(event.id)}>بله</button>
          <button type="button" onClick={() => setConfirming(false)}>نه</button>
        </span>
      : <span className="event-actions">
          <button type="button" aria-label={`ویرایش رویداد ${event.title}`} onClick={() => onEdit(event)}><Pencil size={14}/></button>
          <button type="button" aria-label={`حذف رویداد ${event.title}`} onClick={() => setConfirming(true)}><Trash2 size={14}/></button>
        </span>}
  </div>
}

// Full-screen add/edit event page, portalled to <body> like the add-music
// page so no card's backdrop-filter/overflow can trap or clip it.
function EventFormPage({ initial, onClose, onSave }) {
  const start = parseJalaliKey(initial?.date) || parseJalaliKey(jalaliTodayKey())
  const [title, setTitle] = useState(initial?.title || '')
  const [year, setYear] = useState(start.year)
  const [month, setMonth] = useState(start.month)
  const [day, setDay] = useState(start.day)
  const [time, setTime] = useState(initial?.time || '')
  const [note, setNote] = useState(initial?.note || '')
  const [reminder, setReminder] = useState(initial?.reminder || 'same-day')

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  const maxDay = daysInJalaliMonth(year, month)
  const safeDay = Math.min(day, maxDay)
  const currentYear = parseJalaliKey(jalaliTodayKey()).year
  const years = Array.from({ length: 8 }, (_, i) => Math.min(currentYear, start.year) - 1 + i)

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    const event = {
      id: initial?.id || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      title: title.trim(),
      date: jalaliKey(year, month, safeDay),
      time,
      note: note.trim(),
      reminder,
      createdAt: initial?.createdAt || new Date().toISOString(),
    }
    event.reminderAt = eventReminderAt(event)
    onSave(event)
    onClose()
  }

  return createPortal(
    <motion.div className="event-page" dir="rtl" role="dialog" aria-modal="true"
      aria-label={initial?.id ? 'ویرایش رویداد' : 'افزودن رویداد'}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, ease: 'easeOut' }}>
      <div className="event-page-head">
        <button type="button" className="event-page-back" onClick={onClose} aria-label="برگشت"><ArrowRight size={19}/></button>
        <div>
          <h2>{initial?.id ? 'ویرایش رویداد' : 'افزودن رویداد'}</h2>
          <p>یک روز قشنگ رو برای خودت علامت بزن ☾</p>
        </div>
        <span className="event-page-icon"><CalendarPlus size={21}/></span>
      </div>
      <form className="event-form" onSubmit={submit}>
        <label className="event-field">عنوان رویداد
          <input autoFocus value={title} maxLength={80} onChange={e => setTitle(e.target.value)}
            placeholder="مثلاً تولد مامان، قرار دکتر…" aria-label="عنوان رویداد"/>
        </label>
        <fieldset className="event-field event-date-field">
          <legend>تاریخ رویداد (شمسی)</legend>
          <div className="event-date-selects">
            <label>روز
              <select value={safeDay} onChange={e => setDay(Number(e.target.value))} aria-label="روز">
                {Array.from({ length: maxDay }, (_, i) => i + 1).map(d =>
                  <option key={d} value={d}>{toFaDigits(d)}</option>)}
              </select>
            </label>
            <label>ماه
              <select value={month} onChange={e => setMonth(Number(e.target.value))} aria-label="ماه">
                {JALALI_MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
              </select>
            </label>
            <label>سال
              <select value={year} onChange={e => setYear(Number(e.target.value))} aria-label="سال">
                {years.map(y => <option key={y} value={y}>{toFaDigits(y)}</option>)}
              </select>
            </label>
          </div>
        </fieldset>
        <label className="event-field">ساعت (اختیاری)
          <span className="event-time-row">
            <Clock3 size={15}/>
            <input type="time" value={time} onChange={e => setTime(e.target.value)} aria-label="ساعت رویداد"/>
            {time && <button type="button" onClick={() => setTime('')}>بدون ساعت</button>}
          </span>
        </label>
        <label className="event-field">یادآوری
          <select value={reminder} onChange={e => setReminder(e.target.value)} aria-label="یادآوری رویداد">
            {EVENT_REMINDER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <small>یادآوری وقتی برنامه باز یا روی گوشی نصب شده باشد بهترین کار را می‌کند.</small>
        </label>
        <label className="event-field">توضیح (اختیاری)
          <textarea value={note} maxLength={200} rows={3} onChange={e => setNote(e.target.value)}
            placeholder="یه یادداشت کوچیک برای خودت…" aria-label="توضیح رویداد"/>
        </label>
        <div className="event-form-actions">
          <button type="button" className="event-cancel" onClick={onClose}>انصراف</button>
          <button type="submit" className="event-submit" disabled={!title.trim()}>
            <Sparkles size={15}/>{initial?.id ? 'ذخیرهٔ تغییرات' : 'افزودن رویداد'}
          </button>
        </div>
      </form>
    </motion.div>, document.body)
}

export default function Calendar({ tasks = [], events = [], onSaveEvent, onDeleteEvent }) {
  const [month, setMonth] = useState(() => moment().locale('fa').startOf('jMonth'))
  const [selected, setSelected] = useState(() => jalaliTodayKey())
  const [formInitial, setFormInitial] = useState(null) // null = closed; {} = new
  const [showPast, setShowPast] = useState(false)
  const todayKey = jalaliTodayKey()
  const cells = useMemo(() => {
    const start = month.clone().startOf('jMonth')
    const offset = (start.day() + 1) % 7
    const count = month.jDaysInMonth()
    return Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, i) => {
      const day = i - offset + 1
      return day > 0 && day <= count ? day : null
    })
  }, [month])
  const selectedLabel = toFaDigits(moment(selected, 'jYYYY-jM-jD').locale('fa').format('dddd jD jMMMM'))
  const goMonth = (amount) => setMonth(current => current.clone().add(amount, 'jMonth'))
  const dayTasks = tasks.filter(t => t.dueDate === selected || (t.tag === 'امروز' && selected === todayKey))
  const dayEvents = events.filter(e => e.date === selected)
  const upcoming = useMemo(() => upcomingEvents(events), [events])
  const past = useMemo(() => pastEvents(events), [events])
  const eventDates = useMemo(() => new Set(events.map(e => e.date)), [events])

  return <section className="calendar-page" dir="rtl">
    <div className="calendar-title-row"><div><span className="calendar-eyebrow"><Sparkles size={14}/> برنامه‌هایت را با آرامش بچین</span><h1>تقویم شمسی <span>☾</span></h1><p>روزهای پیش رو، یک قدم در هر بار.</p></div><div className="calendar-title-icon"><CalendarDays size={25}/></div></div>
    <button type="button" className="add-event-button" onClick={() => setFormInitial({ date: selected })}>
      <Plus size={16}/> افزودن رویداد
    </button>
    <div className="calendar-card">
      <div className="calendar-monthbar"><button aria-label="ماه بعد" onClick={()=>goMonth(1)}><ChevronRight/></button><div><strong>{JALALI_MONTHS[month.jMonth()]}</strong><span>{toFaDigits(month.format('jYYYY'))}</span></div><button aria-label="ماه قبل" onClick={()=>goMonth(-1)}><ChevronLeft/></button></div>
      <div className="calendar-grid calendar-weekdays">{weekDays.map((day,i)=><span key={`${day}-${i}`}>{day}</span>)}</div>
      <div className="calendar-grid calendar-dates">{cells.map((day,i)=>{
        if (!day) return <span className="calendar-blank" key={`blank-${i}`}/>;
        const date = month.clone().jDate(day).format('jYYYY-jM-jD')
        const isToday = date === todayKey
        const hasTask = tasks.some(task => task.dueDate === date || (task.tag === 'امروز' && isToday))
        const hasEvent = eventDates.has(date)
        return <button key={date} aria-label={`${toFaDigits(day)} ${JALALI_MONTHS[month.jMonth()]}${hasEvent ? '، دارای رویداد' : ''}`}
          className={`calendar-day ${isToday?'today':''} ${selected===date?'chosen':''} ${hasEvent?'has-event':''}`}
          onClick={()=>setSelected(date)}><span>{toFaDigits(day)}</span>{hasTask&&<i/>}</button>
      })}</div>
      <div className="calendar-legend"><span><i className="legend-today"/> امروز</span><span><i className="legend-task"/> روزِ دارای کار</span><span><i className="legend-event"/> روزِ دارای رویداد</span></div>
    </div>
    <div className="calendar-agenda"><div className="agenda-heading"><div><span>برنامهٔ روز</span><h2>{selectedLabel}</h2></div><span className="agenda-count">{toFaDigits(dayTasks.length)} کار{dayEvents.length ? ` · ${toFaDigits(dayEvents.length)} رویداد` : ''}</span></div>
      {dayEvents.map(event => <EventRow key={event.id} event={event} onEdit={setFormInitial} onDelete={onDeleteEvent}/>)}
      {dayTasks.length ? dayTasks.map((task,i)=><div className="agenda-task" key={`${task.title}-${i}`}><span className={`agenda-dot ${task.done?'agenda-done':''}`}/><span>{task.title}</span>{task.done&&<small>انجام شد</small>}</div>)
        : !dayEvents.length && <div className="agenda-empty"><span>☁️</span><b>این روز هنوز خالیه</b><small>جای یک برنامهٔ قشنگ اینجاست.</small></div>}
      <button type="button" className="add-event-day-button" onClick={() => setFormInitial({ date: selected })}>
        <Plus size={14}/> رویداد در این روز
      </button>
    </div>
    <div className="upcoming-events">
      <div className="agenda-heading"><div><span>از امروز به بعد</span><h2>رویدادهای پیش رو</h2></div><span className="agenda-count">{toFaDigits(upcoming.length)} رویداد</span></div>
      {upcoming.length
        ? upcoming.map(event => <EventRow key={event.id} event={event} onEdit={setFormInitial} onDelete={onDeleteEvent}/>)
        : <div className="agenda-empty"><span>🌙</span><b>رویداد پیش رویی نداری</b><small>با دکمهٔ «افزودن رویداد» اولین رویدادت رو بساز.</small></div>}
      {past.length > 0 && <>
        <button type="button" className="past-events-toggle" onClick={() => setShowPast(v => !v)} aria-expanded={showPast}>
          رویدادهای گذشته ({toFaDigits(past.length)}) {showPast ? '▴' : '▾'}
        </button>
        {showPast && past.map(event => <EventRow key={event.id} event={event} onEdit={setFormInitial} onDelete={onDeleteEvent}/>)}
      </>}
    </div>
    {formInitial && <EventFormPage initial={formInitial} onClose={() => setFormInitial(null)} onSave={onSaveEvent}/>}
  </section>
}
