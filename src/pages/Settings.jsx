import { useRef, useState } from 'react'
import { Download, Smartphone, UserRound, Share, PlusSquare, CircleCheck, Info, Palette, Check, DatabaseBackup, Upload, Undo2 } from 'lucide-react'
import { THEMES, getStoredThemeId, setTheme } from '../data/themes.js'
import '../styles/settings.css'
import { collectBackup, validateBackup, applyBackup, restoreSnapshot, hasSnapshot, LAST_BACKUP_KEY } from '../utils/backup.js'

export default function Settings({profile,saveName,pwa,version}){
  const [name,setName]=useState(profile?.name||'');const [notice,setNotice]=useState('');const [themeId,setThemeId]=useState(getStoredThemeId)
  const [pendingImport,setPendingImport]=useState(null);const [canUndo,setCanUndo]=useState(()=>hasSnapshot());const fileRef=useRef(null)
  const lastBackup=(()=>{try{return localStorage.getItem(LAST_BACKUP_KEY)}catch{return null}})()
  const exportBackup=async()=>{
    const backup=collectBackup();const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'})
    const filename=`dreamy-to-do-backup-${backup.exportedAt.slice(0,10)}.json`
    try{localStorage.setItem(LAST_BACKUP_KEY,backup.exportedAt)}catch{}
    const file=new File([blob],filename,{type:'application/json'})
    if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'پشتیبان Dreamy To-Do'});setNotice('فایل پشتیبان آمادهٔ اشتراک شد ✨');return}catch{}}
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
    setNotice('پشتیبان دانلود شد؛ جایی امن نگهش دار ✨')
  }
  const pickImportFile=async(e)=>{
    const file=e.target.files?.[0];e.target.value='';if(!file)return
    try{
      const parsed=JSON.parse(await file.text());const result=validateBackup(parsed)
      if(!result.ok){setNotice(result.error);return}
      setPendingImport({...result,data:parsed.data})
    }catch{setNotice('فایل پشتیبان خوانا نیست.')}
  }
  const runImport=(mode)=>{
    if(!pendingImport)return
    applyBackup(pendingImport.data,mode);setPendingImport(null);setCanUndo(true)
    setNotice('بازیابی انجام شد؛ برنامه دوباره بارگذاری می‌شود…')
    setTimeout(()=>window.location.reload(),700)
  }
  const undoImport=()=>{if(restoreSnapshot()){setNotice('به حالت قبل از بازیابی برگشتیم؛ برنامه دوباره بارگذاری می‌شود…');setTimeout(()=>window.location.reload(),700)}else setNotice('نسخهٔ قبل از بازیابی پیدا نشد.')}
  const chooseTheme=(id)=>{const theme=setTheme(id);setThemeId(theme.id);setNotice(`تم «${theme.name}» انتخاب شد ✨`)}
  const save=(e)=>{e.preventDefault();const result=saveName(name);setNotice(result.ok?'نامت ذخیره شد ✨':result.error)}
  const install=async()=>{if(pwa.canPrompt){const outcome=await pwa.install();setNotice(outcome==='accepted'?'درخواست نصب پذیرفته شد.':'نصب انجام نشد؛ هر زمان خواستی دوباره امتحان کن.')}else setNotice('برای افزودن برنامه، راهنمای زیر را دنبال کن.')}
  return <section className="settings-page" dir="rtl"><header className="settings-title"><span>⚙</span><h1>تنظیمات</h1></header><form className="settings-card profile-settings" onSubmit={save}><div className="settings-card-title"><UserRound/><div><b>پروفایل تو</b><small>نامی که در برنامه صدات می‌کنیم</small></div></div><label>نام نمایشی<input value={name} maxLength={32} onChange={e=>setName(e.target.value)} placeholder="اسم خودت رو وارد کن..." required/></label>{profile?.createdAt&&<small className="profile-created">عضو از {new Intl.DateTimeFormat('fa-IR',{dateStyle:'long'}).format(new Date(profile.createdAt))}</small>}<button className="settings-save">ذخیرهٔ نام</button></form>
  <section className="settings-card theme-settings"><div className="settings-card-title"><Palette/><div><b>تم رنگی</b><small>رنگ فضای برنامه رو به سلیقهٔ خودت عوض کن</small></div></div><div className="theme-options" role="group" aria-label="انتخاب تم رنگی">{THEMES.map((theme)=><button key={theme.id} type="button" className={`theme-option${theme.id===themeId?' selected':''}`} aria-pressed={theme.id===themeId} onClick={()=>chooseTheme(theme.id)}><span className="theme-swatch" style={{background:`linear-gradient(135deg, ${theme.colors[0]} 0%, ${theme.colors[1]} 58%, ${theme.colors[2]} 100%)`}}>{theme.id===themeId&&<span className="theme-check"><Check size={14}/></span>}</span><b>{theme.name}</b><small>{theme.description}</small></button>)}</div></section>
  <section className="settings-card install-settings"><div className="settings-card-title"><Smartphone/><div><b>نصب Dreamy To-Do</b><small>برنامه رو به صفحه اصلی گوشیت اضافه کن تا مثل یک اپ مستقل ازش استفاده کنی.</small></div></div><div className="app-identity"><img src="/icons/icon-192.png" alt="لوگوی Dreamy To-Do"/><div><b>Dreamy To-Do</b><small>فضایی آرام برای برنامه‌ریزی روزانه</small></div></div><button className="settings-save install-button" disabled={pwa.installed} onClick={install}>{pwa.installed?<><CircleCheck size={17}/> برنامه نصب شده است</>:<><Download size={17}/>{pwa.canPrompt?'نصب برنامه':'راهنمای افزودن به صفحه اصلی'}</>}</button>{pwa.ios&&!pwa.installed&&<div className="install-guide"><b>افزودن به صفحهٔ اصلی در Safari</b><span><Share size={15}/> ۱. منوی Share را باز کن</span><span><PlusSquare size={15}/> ۲. گزینهٔ Add to Home Screen را بزن</span><span>۳. افزودن را تأیید کن</span></div>}{!pwa.ios&&!pwa.canPrompt&&!pwa.installed&&<p className="manual-install-tip">از منوی مرورگر گزینهٔ Install app یا Add to Home Screen را انتخاب کن.</p>}</section>
  <section className="settings-card backup-settings"><div className="settings-card-title"><DatabaseBackup/><div><b>پشتیبان و بازیابی</b><small>از کارها و تنظیماتت یک فایل امن نگه دار</small></div></div><div className="backup-actions"><button className="settings-save" onClick={exportBackup}><Download size={16}/> گرفتن فایل پشتیبان</button><button className="backup-secondary" onClick={()=>fileRef.current?.click()}><Upload size={16}/> بازیابی از فایل پشتیبان</button>{canUndo&&<button className="backup-secondary" onClick={undoImport}><Undo2 size={16}/> برگرداندن حالت قبل از آخرین بازیابی</button>}</div><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={pickImportFile} aria-label="انتخاب فایل پشتیبان"/>{lastBackup&&<p className="backup-note">آخرین پشتیبان: {new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(lastBackup))}</p>}{pendingImport&&<div className="backup-choice"><b>فایل پشتیبان آماده است{(pendingImport.taskCount||pendingImport.eventCount)?` (${pendingImport.taskCount} کار، ${pendingImport.eventCount} رویداد)`:''}</b><span>«ادغام» داده‌های فعلی را نگه می‌دارد و موارد فایل را به آن اضافه می‌کند. «جایگزینی» داده‌های فایل را جای داده‌های فعلی می‌نشاند. در هر دو حالت، قبلش از وضعیت فعلی یک نسخه نگه می‌داریم تا قابل برگشت باشد.</span><button className="settings-save" onClick={()=>runImport('merge')}>ادغام با داده‌های فعلی</button><button className="backup-secondary" onClick={()=>runImport('replace')}>جایگزینی کامل</button><button className="backup-secondary" onClick={()=>setPendingImport(null)}>انصراف</button></div>}<p className="backup-note">فایل پشتیبان شامل کارها، برچسب‌ها، یادآوری‌ها، رویدادهای تقویم، تم و دستاوردهاست؛ فایل‌های موسیقی داخل برنامه در آن نیستند.</p></section>
  <section className="settings-card app-info"><div className="settings-card-title"><Info/><div><b>دربارهٔ برنامه</b><small>اطلاعات نسخه و وضعیت</small></div></div><div className="info-row"><span>نام برنامه</span><b>Dreamy To-Do</b></div><div className="info-row"><span>نسخه</span><b>{version}</b></div><div className="info-row"><span>وضعیت نصب</span><b>{pwa.installed?'نصب‌شده':'نسخهٔ وب'}</b></div><div className="info-caption">اطلاعات برنامه و فعالیت‌ها روی همین مرورگر ذخیره می‌شوند.</div></section>{notice&&<div className="settings-notice" role="status">{notice}</div>}</section>
}
