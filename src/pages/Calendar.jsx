import { useMemo, useState } from 'react'
import moment from 'jalali-moment'
import { ChevronRight, ChevronLeft, CalendarDays, Sparkles } from 'lucide-react'

const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const monthNames = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']

export default function Calendar({ tasks = [] }) {
  const [month, setMonth] = useState(() => moment().locale('fa').startOf('jMonth'))
  const [selected, setSelected] = useState(() => moment().locale('fa').format('jYYYY-jM-jD'))
  const cells = useMemo(() => {
    const start = month.clone().startOf('jMonth')
    const offset = (start.day() + 1) % 7
    const count = month.jDaysInMonth()
    return Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, i) => {
      const day = i - offset + 1
      return day > 0 && day <= count ? day : null
    })
  }, [month])
  const selectedLabel = moment(selected, 'jYYYY-jM-jD').locale('fa').format('jD jMMMM')
  const goMonth = (amount) => setMonth(current => current.clone().add(amount, 'jMonth'))

  return <section className="calendar-page" dir="rtl">
    <div className="calendar-title-row"><div><span className="calendar-eyebrow"><Sparkles size={14}/> برنامه‌هایت را با آرامش بچین</span><h1>تقویم شمسی <span>☾</span></h1><p>روزهای پیش رو، یک قدم در هر بار.</p></div><div className="calendar-title-icon"><CalendarDays size={25}/></div></div>
    <div className="calendar-card">
      <div className="calendar-monthbar"><button aria-label="ماه بعد" onClick={()=>goMonth(1)}><ChevronRight/></button><div><strong>{monthNames[month.jMonth()]}</strong><span>{month.format('jYYYY')}</span></div><button aria-label="ماه قبل" onClick={()=>goMonth(-1)}><ChevronLeft/></button></div>
      <div className="calendar-grid calendar-weekdays">{weekDays.map((day,i)=><span key={`${day}-${i}`}>{day}</span>)}</div>
      <div className="calendar-grid calendar-dates">{cells.map((day,i)=>{
        if (!day) return <span className="calendar-blank" key={`blank-${i}`}/>;
        const date = month.clone().jDate(day).format('jYYYY-jM-jD')
        const isToday = date === moment().locale('fa').format('jYYYY-jM-jD')
        const hasTask = tasks.some(task => task.dueDate === date || (task.tag === 'امروز' && isToday))
        return <button key={date} className={`calendar-day ${isToday?'today':''} ${selected===date?'chosen':''}`} onClick={()=>setSelected(date)}><span>{moment(date,'jYYYY-jM-jD').format('jD')}</span>{hasTask&&<i/>}</button>
      })}</div>
      <div className="calendar-legend"><span><i className="legend-today"/> امروز</span><span><i className="legend-task"/> روزِ دارای کار</span></div>
    </div>
    <div className="calendar-agenda"><div className="agenda-heading"><div><span>برنامهٔ روز</span><h2>{selectedLabel}</h2></div><span className="agenda-count">{tasks.filter(t=>t.dueDate===selected || (t.tag==='امروز'&&selected===moment().locale('fa').format('jYYYY-jM-jD'))).length} کار</span></div>
      {tasks.filter(t=>t.dueDate===selected || (t.tag==='امروز'&&selected===moment().locale('fa').format('jYYYY-jM-jD'))).length ? tasks.filter(t=>t.dueDate===selected || (t.tag==='امروز'&&selected===moment().locale('fa').format('jYYYY-jM-jD'))).map((task,i)=><div className="agenda-task" key={`${task.title}-${i}`}><span className={`agenda-dot ${task.done?'agenda-done':''}`}/><span>{task.title}</span>{task.done&&<small>انجام شد</small>}</div>) : <div className="agenda-empty"><span>☁️</span><b>این روز هنوز خالیه</b><small>جای یک برنامهٔ قشنگ اینجاست.</small></div>}
    </div>
  </section>
}
