import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import moment from 'jalali-moment'
import Calendar from './pages/Calendar.jsx'
import { House, CalendarDays, Settings, Plus, Sparkles, Menu, Circle, CircleCheck, Clock3, Star, X, Flame, Trophy, ChevronLeft, Clock, Maximize2, Minimize2, Trash2, Search, RotateCcw, Play, Pause, TimerReset, Flag, SlidersHorizontal, Music2 } from 'lucide-react'
import Achievements from './pages/Achievements.jsx'
import MusicPlayer from './components/MusicPlayer.jsx'
import { useAchievements } from './hooks/useAchievements.js'
import { readStore, writeStore } from './utils/storageUtils.js'
import SettingsPage from './pages/Settings.jsx'
import { useUserProfile } from './hooks/useUserProfile.js'
import { usePwaInstall } from './hooks/usePwaInstall.js'
import { tehranCalendarInfo } from './utils/storageUtils.js'

const nav = [{ label: 'خانه', Icon: House }, { label: 'تقویم', Icon: CalendarDays }, { label: 'دستاوردها', Icon: Trophy }, { label: 'تنظیمات', Icon: Settings }]

export default function App() {
  const [tasks, setTasks] = useState(() => readStore('dreamy_tasks', []).map((task,index)=>({...task,id:task.id||`legacy-${index}-${task.createdAt||task.title}`})))
  const [draft, setDraft] = useState('')
  const [draftPriority, setDraftPriority] = useState('normal')
  const [draftEstimate, setDraftEstimate] = useState('25')
  const [draftRepeat, setDraftRepeat] = useState('none')
  const [filter, setFilter] = useState('همه')
  const [search, setSearch] = useState('')
  const [focusSeconds, setFocusSeconds] = useState(() => readStore('dreamy_focus_seconds', 25 * 60))
  const [focusDuration, setFocusDuration] = useState(() => readStore('dreamy_focus_duration', 25))
  const [focusRunning, setFocusRunning] = useState(false)
  const [focusSessions, setFocusSessions] = useState(() => readStore('dreamy_focus_sessions', 0))
  const [focusSettingsOpen, setFocusSettingsOpen] = useState(false)
  const [focusDraftMinutes, setFocusDraftMinutes] = useState('25')
  const [quickAddRequested, setQuickAddRequested] = useState(false)
  const quickAddInputRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [musicAddRequested, setMusicAddRequested] = useState(false)
  const [activeNav, setActiveNav] = useState('خانه')
  const achievements = useAchievements()
  const {profile,saveName}=useUserProfile()
  const pwa=usePwaInstall()
  const [nameDraft,setNameDraft]=useState('')
  const [profileError,setProfileError]=useState('')
  const [isFullscreen,setIsFullscreen]=useState(Boolean(document.fullscreenElement))
  const fullscreenPending=useRef(false)
  const fullscreenSupported=Boolean(document.fullscreenEnabled&&document.documentElement.requestFullscreen)
  const [fullscreenMessage,setFullscreenMessage]=useState('')
  useEffect(() => { writeStore('dreamy_tasks', tasks) }, [tasks])
  useEffect(() => { writeStore('dreamy_focus_seconds', focusSeconds) }, [focusSeconds])
  useEffect(() => { writeStore('dreamy_focus_duration', focusDuration) }, [focusDuration])
  useEffect(() => { writeStore('dreamy_focus_sessions', focusSessions) }, [focusSessions])
  useEffect(() => {
    if (!focusRunning) return
    const timer = window.setInterval(() => setFocusSeconds(current => {
      if (current <= 1) { setFocusRunning(false); setFocusSessions(total => total + 1); return focusDuration * 60 }
      return current - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [focusRunning, focusDuration])
  useEffect(() => { document.body.style.overflow = menuOpen ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [menuOpen])
  const navigate = (label) => { setActiveNav(label); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openQuickAdd = () => { setQuickAddRequested(true); navigate('خانه') }
  useEffect(() => {
    if (!quickAddRequested || activeNav !== 'خانه') return
    const frame = window.requestAnimationFrame(() => {
      quickAddInputRef.current?.focus()
      setQuickAddRequested(false)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [activeNav, quickAddRequested])
  useEffect(()=>{const update=()=>{setIsFullscreen(Boolean(document.fullscreenElement));fullscreenPending.current=false};document.addEventListener('fullscreenchange',update);return()=>document.removeEventListener('fullscreenchange',update)},[])
  const toggleFullscreen=async()=>{if(fullscreenPending.current)return;if(!fullscreenSupported){setIsFullscreen(Boolean(document.fullscreenElement));setFullscreenMessage('حالت تمام‌صفحه در این مرورگر پشتیبانی نمی‌شود.');return}fullscreenPending.current=true;try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fullscreenPending.current=false;setFullscreenMessage('مرورگر اجازهٔ تغییر حالت تمام‌صفحه را نداد.')}}
  const [tehranNow, setTehranNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setTehranNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const tehranCalendar = tehranCalendarInfo(tehranNow)
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])
  const addTask = (e) => { e.preventDefault(); if (!draft.trim()) return; setTasks(current=>[...current, { id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`, title: draft.trim(), tag: 'امروز', done: false, priority: draftPriority === 'high', estimate: Number(draftEstimate), repeat: draftRepeat }]); setDraft('') }
  const toggle = (id) => setTasks(current=>{
    const task=current.find(item=>item.id===id)
    if(!task) return current
    const next=current.map(item=>item.id===id?{...item,done:!item.done}:item)
    if(task.done || task.repeat==='none') return next
    const days=task.repeat==='daily'?1:7
    const dueDate=moment().locale('fa').add(days,'day').format('jYYYY-jM-jD')
    return [...next,{...task,id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,done:false,dueDate,tag:task.repeat==='daily'?'فردا':'هفتهٔ بعد'}]
  })
  const shown = tasks.filter(t => {
    const matchesFilter = filter==='همه' || (filter==='امروز' && (t.tag==='امروز'||!t.dueDate)) || (filter==='مهم'&&t.priority) || (filter==='عقب‌افتاده'&&t.dueDate&&moment(t.dueDate,'jYYYY-jM-jD').isBefore(moment().locale('fa').startOf('day')))
    return matchesFilter && t.title.toLocaleLowerCase('fa').includes(search.trim().toLocaleLowerCase('fa'))
  })
  const focusMinutes = String(Math.floor(focusSeconds / 60)).padStart(2,'0')
  const focusRemainder = String(focusSeconds % 60).padStart(2,'0')
  const openFocusSettings = () => { setFocusRunning(false); setFocusDraftMinutes(String(Math.max(1, Math.ceil(focusSeconds / 60)))); setFocusSettingsOpen(true) }
  const saveFocusDuration = (event) => {
    event.preventDefault()
    const minutes = Math.round(Number(focusDraftMinutes))
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) return
    setFocusDuration(minutes)
    setFocusSeconds(minutes * 60)
    setFocusRunning(false)
    setFocusSettingsOpen(false)
  }
  if(!profile?.name)return <div className="onboarding-backdrop"><motion.form className="onboarding-card" dir="rtl" initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} onSubmit={e=>{e.preventDefault();const result=saveName(nameDraft);if(!result.ok)setProfileError(result.error)}}><div className="brand-icon"><Sparkles/></div><h1>به فضای رویایی خودت خوش اومدی!</h1><p>دوست داری چطور صدات کنیم؟</p><input autoFocus required maxLength={32} value={nameDraft} onChange={e=>setNameDraft(e.target.value)} placeholder="اسم خودت رو وارد کن..."/><small>{profileError}</small><button>شروع کنیم ✨</button></motion.form></div>
  return <main className={`shell${isFullscreen ? ' shell--fullscreen' : ''}`}>
    <aside className="sidebar"><div className="brand"><span className="brand-icon"><Sparkles size={19}/></span><span>Dreamy<span className="brand-light"> To-Do</span></span></div><div className="side-caption">فضای شخصی تو</div><nav>{nav.map(({label, Icon}) => <button onClick={()=>navigate(label)} className={`side-link ${activeNav===label?'selected':''}`} key={label}><Icon size={19}/>{label}</button>)}</nav><div className="sidebar-note"><Sparkles size={16}/><span>قدم‌های کوچک،<br/>تغییرهای بزرگ.</span></div><div className="profile"><div className="avatar">{profile.name.slice(0,1)}</div><div><b>سلام، {profile.name}</b><small>روزت روشن ✨</small></div></div></aside>
    <section className="content"><header className="topbar"><div className="topbar-actions"><button className="icon-button menu-button" aria-label="باز کردن منو" aria-expanded={menuOpen} onClick={()=>setMenuOpen(true)}><Menu/></button>{fullscreenSupported&&<button className="icon-button fullscreen-button" aria-label={isFullscreen?'خروج از تمام‌صفحه':'ورود به تمام‌صفحه'} title={isFullscreen?'خروج از تمام‌صفحه':'ورود به تمام‌صفحه'} aria-pressed={isFullscreen} onClick={toggleFullscreen}>{isFullscreen?<Minimize2/>:<Maximize2/>}</button>}</div><div className="tehran-clock" aria-label="زمان تهران"><span className="live-indicator"/><div className="tehran-date">{tehranCalendar.dateLabel}</div><span className="clock-separator"/><Clock size={15} className="clock-icon"/><time className="tehran-time" dir="ltr">{tehranCalendar.timeLabel}</time><span className="tehran-zone">تهران</span></div><button className="icon-button settings-button" aria-label="تنظیمات" onClick={()=>navigate('تنظیمات')}><Settings size={19}/></button></header>{fullscreenMessage&&<button className="fullscreen-message" onClick={()=>setFullscreenMessage('')}>{fullscreenMessage} ×</button>}
      <motion.div className="page-transition" key={activeNav} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:.24,ease:'easeOut'}}>{activeNav==='تقویم' ? <Calendar tasks={tasks}/> : activeNav==='دستاوردها' ? <Achievements {...achievements}/> : activeNav==='تنظیمات' ? <SettingsPage profile={profile} saveName={saveName} pwa={pwa} version={__APP_VERSION__}/> : activeNav==='خانه' ? <>
      <div className="welcome"><div><div className="eyebrow">یک شروع آرام برای امروز</div><h1>سلام، {profile.name} <span>♡</span></h1><p>برای رویاهایت جا باز کن؛ بقیه‌اش قدم به قدم پیش می‌رود.</p></div><div className="moon-art" aria-hidden="true"><span className="moon">☾</span><i>✦</i><b>✧</b></div></div>
      <MusicPlayer addRequested={musicAddRequested} onAddHandled={()=>setMusicAddRequested(false)}/>
      <section className="summary"><div><span>کارهای امروز</span><strong>{tasks.filter(t=>!t.done).length}<small> کار باقی‌مانده</small></strong></div><div className="progress-ring"><span>{Math.round((tasks.filter(t=>t.done).length/Math.max(tasks.length,1))*100)}٪</span></div><div className="summary-caption">آرام پیش برو،<br/>داری عالی انجامش می‌دی ✨</div></section>
      <section className="focus-card" aria-label="تایمر تمرکز">
        <div className="focus-copy"><span className="focus-kicker"><Clock3 size={15}/> زمان تمرکز</span><strong dir="ltr">{focusMinutes}:{focusRemainder}</strong><small>{focusSessions ? `${focusSessions} جلسهٔ کامل امروز` : 'یک جلسهٔ آرام برای شروع'}</small></div>
        <div className="focus-actions"><button className="focus-main" onClick={()=>setFocusRunning(r=>!r)} aria-label={focusRunning?'توقف تایمر':'شروع تایمر'}>{focusRunning?<Pause size={18}/>:<Play size={18}/>}<span>{focusRunning?'مکث':'شروع'}</span></button><button className="focus-reset" onClick={()=>{setFocusRunning(false);setFocusSeconds(focusDuration*60)}} aria-label="بازنشانی تایمر"><TimerReset size={18}/></button><button className="focus-settings-button" onClick={openFocusSettings} aria-label="تنظیم زمان تایمر" title="تنظیم زمان تایمر"><SlidersHorizontal size={18}/></button></div>
      </section>
      {focusSettingsOpen&&<div className="focus-settings-backdrop" role="presentation" onClick={()=>setFocusSettingsOpen(false)}><motion.form className="focus-settings-dialog" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="focus-settings-title" initial={{opacity:0,scale:.94,y:10}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.94,y:10}} onClick={event=>event.stopPropagation()} onSubmit={saveFocusDuration}><button type="button" className="focus-settings-close" onClick={()=>setFocusSettingsOpen(false)} aria-label="بستن تنظیمات"><X size={18}/></button><span className="focus-settings-icon"><Clock3 size={21}/></span><h2 id="focus-settings-title">زمان تمرکز خودت را انتخاب کن</h2><p>بین ۱ تا ۲۴۰ دقیقه</p><label>دقیقه<input autoFocus type="number" inputMode="numeric" min="1" max="240" step="1" value={focusDraftMinutes} onChange={event=>setFocusDraftMinutes(event.target.value)} aria-label="مدت زمان تمرکز به دقیقه"/></label><button className="focus-settings-save" type="submit">ثبت زمان <Sparkles size={15}/></button></motion.form></div>}
      <section className="streak-card"><div className="streak-glow"/><div className="streak-top"><div className="streak-icon"><Flame size={21} fill="currentColor"/></div><span className="streak-label">رکورد روزهای پیوسته</span><Trophy className="streak-trophy" size={20}/></div><div className="streak-count"><strong>{achievements.stats.streak}</strong><span>روز پیوسته</span><Flame className="streak-emoji" size={19} aria-hidden="true"/></div><p>هر روز یک قدم برداشتی؛ چه خوب که ادامه می‌دهی.</p><div className="streak-days" dir="rtl">{tehranCalendar.week.map(({label,weekday,dateKey,isToday})=>{const checked=!isToday&&achievements.data.logins.includes(dateKey);return <div className={`streak-day ${isToday?'streak-today':''} ${checked?'streak-done':''}`} key={dateKey} aria-label={`${weekday}${isToday?'، امروز':''}${checked?'، ورود ثبت شده':''}`}><span>{label}</span><i>{isToday?'✦':checked?'✓':''}</i></div>})}</div><div className="streak-footer"><span>{achievements.data.logins.length} روز ورود ثبت شده</span><span>ادامه بده! <span aria-hidden="true">✨</span></span></div></section>
      <form className="quick-add-wrap" onSubmit={addTask}><div className="quick-add"><Sparkles size={19}/><input ref={quickAddInputRef} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="یک کار جدید اضافه کن..." aria-label="کار جدید"/><button aria-label="افزودن کار"><Plus/></button></div><div className="task-options"><label><Flag size={13}/><select value={draftPriority} onChange={e=>setDraftPriority(e.target.value)} aria-label="اولویت"><option value="normal">عادی</option><option value="high">مهم</option></select></label><label><Clock3 size={13}/><select value={draftEstimate} onChange={e=>setDraftEstimate(e.target.value)} aria-label="زمان تخمینی"><option value="10">۱۰ دقیقه</option><option value="25">۲۵ دقیقه</option><option value="45">۴۵ دقیقه</option><option value="60">۶۰ دقیقه</option></select></label><label><RotateCcw size={13}/><select value={draftRepeat} onChange={e=>setDraftRepeat(e.target.value)} aria-label="تکرار"><option value="none">بدون تکرار</option><option value="daily">روزانه</option><option value="weekly">هفتگی</option></select></label></div></form>
      <div className="task-heading"><div><h2>فهرست کارها</h2><span>{tasks.length} کار برای خودت</span></div><button className="more">•••</button></div>
      <label className="task-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جست‌وجو در کارها..." aria-label="جست‌وجو در کارها"/>{search&&<button type="button" onClick={()=>setSearch('')} aria-label="پاک کردن جست‌وجو"><X size={15}/></button>}</label>
      <div className="filters">{['همه','امروز','مهم','عقب‌افتاده'].map(f=><button key={f} onClick={()=>setFilter(f)} className={filter===f?'active':''}>{f==='مهم'&&<Star size={14}/>} {f}</button>)}</div>
      <div className="task-list">{shown.length?shown.map((task,i)=><motion.article className={`task-card ${task.done?'completed':''}`} key={task.id||`${task.title}-${i}`} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*.06}}><button className="check" onClick={()=>toggle(task.id)} aria-label={task.done?'علامت‌گذاری به‌عنوان انجام‌نشده':'تکمیل کار'}>{task.done?<CircleCheck/>:<Circle/>}</button><div className="task-copy"><b>{task.title}</b><div className="task-meta"><span className={`tag ${task.tag==='امروز'?'pink':''}`}>{task.tag}</span>{task.estimate&&<span className="estimate"><Clock3 size={12}/>{task.estimate} دقیقه</span>}{task.repeat&&task.repeat!=='none'&&<RotateCcw size={13} className="repeat-icon"/>}{task.priority&&<Star size={14} className="priority"/>}</div></div><Clock3 className="task-clock" size={17}/><button className="task-delete" aria-label="حذف وظیفه" onClick={()=>setTasks(current=>current.filter(item=>item.id!==task.id))}><Trash2 size={15}/></button></motion.article>):<div className="task-empty">{tasks.length===0?'فهرستت هنوز خالیه؛ اولین وظیفه‌ات رو اضافه کن ✨':'در این فیلتر وظیفه‌ای پیدا نشد.'}</div>}</div>
      <div className="empty-hint">امشب هم برای خودت وقت بگذار <span>☾</span></div></> : null}</motion.div>
    </section><button className="fab" onClick={openQuickAdd} aria-label="افزودن کار"><Plus/></button>
    <nav className="bottom-nav">{nav.map(({label,Icon})=><button onClick={()=>navigate(label)} className={activeNav===label?'current':''} key={label}><Icon/><span>{label}</span></button>)}</nav>
    {achievements.celebration&&<div className="celebration-backdrop" onClick={achievements.dismissCelebration}><motion.div className="celebration-card" initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.85}} onClick={e=>e.stopPropagation()}><span className="celebration-sparkles">✦ ✧ ✦</span><img src="/assets/achievements/feminine-medal.png" alt="مدال افتخار"/><h2>آفرین! مأموریت تکمیل شد.</h2><p>مدال‌های تازه برای تو</p><strong>+{achievements.celebration.reward} 🏅</strong><button onClick={achievements.dismissCelebration}>ادامه بده</button></motion.div></div>}
    {menuOpen&&<div className="drawer-layer" onClick={()=>setMenuOpen(false)}><motion.aside className="mobile-drawer" role="dialog" aria-modal="true" aria-label="منوی اصلی" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:27,stiffness:260}} onClick={e=>e.stopPropagation()}><div className="drawer-head"><div className="brand"><span className="brand-icon"><Sparkles size={19}/></span><span>Dreamy<span className="brand-light"> To-Do</span></span></div><button className="drawer-close" aria-label="بستن منو" onClick={()=>setMenuOpen(false)}><X size={20}/></button></div><div className="drawer-user"><div className="avatar">{profile.name.slice(0,1)}</div><div><b>سلام، {profile.name}</b><small>خوش اومدی به فضای خودت 🌙</small></div></div><div className="drawer-section-label">دسترسی سریع</div><nav className="drawer-nav">{nav.map(({label,Icon})=><button className={`drawer-link ${activeNav===label?'drawer-selected':''}`} key={label} onClick={()=>navigate(label)}><span className="drawer-link-icon"><Icon size={19}/></span><span>{label}</span><ChevronLeft size={16} className="drawer-chevron"/></button>)}<button className="drawer-link" onClick={()=>{setMusicAddRequested(true);setMenuOpen(false);navigate('خانه')}}><span className="drawer-link-icon"><Music2 size={19}/></span><span>اضافه کردن آهنگ</span><ChevronLeft size={16} className="drawer-chevron"/></button></nav><div className="drawer-streak"><div className="drawer-streak-orb"><Flame size={24} fill="currentColor"/></div><div className="drawer-streak-copy"><span>استریک روزانه‌ات</span><strong>{achievements.stats.streak} روز پشت سر هم! 🔥</strong><small>همین‌طور درخشان ادامه بده</small></div><Sparkles className="drawer-spark" size={18}/></div><div className="drawer-bottom"><span className="drawer-moon">☾</span><span>امروز هم برای رویاهایت وقت بگذار</span></div></motion.aside></div>}
  </main>
}
