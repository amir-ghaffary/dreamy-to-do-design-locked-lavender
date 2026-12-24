import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronUp, FileMusic, ListMusic, LoaderCircle, Music2, Pause, Play, Plus, Repeat2, Shuffle, SkipBack, SkipForward, Trash2, Upload, Volume2, X, ArrowRight } from 'lucide-react'
import { blobToDataUrl, readAudioMetadata } from '../utils/audioMetadata.js'
import { loadUserTracks, removeUserTrack, saveUserTrack } from '../utils/musicStorage.js'

const defaultTracks = [
  { id: 'default-shab', title: 'Shab', artist: 'Ragheb @RozMusic.com', src: '/assets/music/ragheb-shab.mp3', cover: '/assets/music/ragheb-shab.jpg', builtIn: true },
  { id: 'default-vaghti-delam-ashegh-mishe', title: 'Vaghti Delam Ashegh Mishe', artist: 'Ragheb @RozMusic.com', src: '/assets/music/ragheb-vaghti-delam-ashegh-mishe.mp3', cover: '/assets/music/ragheb-vaghti-delam-ashegh-mishe.jpg', builtIn: true },
  { id: 'default-bi-hava', title: 'Bi Hava', artist: 'Ragheb @RozMusic.com', src: '/assets/music/ragheb-bi-hava.mp3', cover: '/assets/music/ragheb-bi-hava.jpg', builtIn: true },
  { id: 'default-track-04', title: 'آهنگ ناشناس', artist: 'هنرمند ناشناس', src: '/assets/music/dreamy-track-04.mp3', cover: '/assets/music/dreamy-track-04.jpg', builtIn: true },
]

const formatTime = seconds => {
  if (!Number.isFinite(seconds)) return '۰:۰۰'
  const minutes = Math.floor(seconds / 60).toLocaleString('fa-IR')
  const remainder = String(Math.floor(seconds % 60)).padStart(2, '0').replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit])
  return `${minutes}:${remainder}`
}

export default function MusicPlayer({ addRequested, onAddHandled }) {
  const audioRef = useRef(null)
  const objectUrls = useRef(new Map())
  const [userTracks, setUserTracks] = useState([])
  const [trackIndex, setTrackIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(.72)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [playlistOpen, setPlaylistOpen] = useState(false)
  const [error, setError] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [newFile, setNewFile] = useState(null)
  const [draft, setDraft] = useState({ title: '', artist: '', cover: '' })
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(null)
  const tracks = useMemo(() => [...defaultTracks, ...userTracks], [userTracks])
  const current = tracks[trackIndex] || tracks[0]

  useEffect(() => {
    loadUserTracks().then(saved => {
      const hydrated = saved.map(track => {
        const src = URL.createObjectURL(track.audio)
        objectUrls.current.set(track.id, src)
        return { ...track, src }
      })
      setUserTracks(hydrated)
    }).catch(() => setError('دسترسی به کتابخانهٔ موسیقی ممکن نشد.'))
    return () => objectUrls.current.forEach(url => URL.revokeObjectURL(url))
  }, [])
  useEffect(() => {
    if (addRequested) { setAddOpen(true); onAddHandled?.() }
  }, [addRequested, onAddHandled])
  useEffect(() => {
    if (!addOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => { if (event.key === 'Escape') setAddOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey) }
  }, [addOpen])
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    audio.src = current.src
    audio.volume = volume
    setCurrentTime(0)
    setDuration(0)
    if (playing) audio.play().catch(() => { setPlaying(false); setError('پخش این آهنگ توسط مرورگر ممکن نشد.') })
  }, [current?.id])
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume }, [volume])

  const playTrack = async index => {
    setTrackIndex(index)
    setPlaying(true)
    setError('')
  }
  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) { audio.pause(); setPlaying(false); return }
    try { await audio.play(); setPlaying(true); setError('') } catch { setError('برای پخش، دوباره دکمهٔ پخش را لمس کن.') }
  }
  const nextTrack = () => {
    if (!tracks.length) return
    const next = shuffle && tracks.length > 1 ? (trackIndex + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length : (trackIndex + 1) % tracks.length
    playTrack(next)
  }
  const previousTrack = () => {
    if (!tracks.length) return
    if (currentTime > 4 && audioRef.current) { audioRef.current.currentTime = 0; return }
    playTrack((trackIndex - 1 + tracks.length) % tracks.length)
  }
  const seek = event => { const value = Number(event.target.value); if (audioRef.current) audioRef.current.currentTime = value; setCurrentTime(value) }
  const chooseFile = async file => {
    if (!file) return
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) { setError('لطفاً یک فایل صوتی معتبر انتخاب کن.'); return }
    setError('')
    setNewFile(file)
    const metadata = await readAudioMetadata(file).catch(() => ({ title: file.name.replace(/\.[^.]+$/, ''), artist: '', cover: '' }))
    setDraft({ title: metadata.title || '', artist: metadata.artist || '', cover: metadata.cover || '' })
  }
  const chooseCover = async file => {
    if (!file?.type.startsWith('image/')) return
    const cover = await blobToDataUrl(file)
    setDraft(currentDraft => ({ ...currentDraft, cover }))
  }
  const addTrack = async event => {
    event.preventDefault()
    if (!newFile) { setError('ابتدا فایل موسیقی را انتخاب کن.'); return }
    setSaving(true)
    const id = globalThis.crypto?.randomUUID?.() || `user-${Date.now()}`
    const record = { id, title: draft.title.trim() || 'آهنگ ناشناس', artist: draft.artist.trim() || 'هنرمند ناشناس', cover: draft.cover, audio: newFile, builtIn: false }
    try {
      await saveUserTrack(record)
      const src = URL.createObjectURL(newFile)
      objectUrls.current.set(id, src)
      setUserTracks(previous => [...previous, { ...record, src }])
      setAddOpen(false); setNewFile(null); setDraft({ title: '', artist: '', cover: '' })
    } catch { setError('ذخیرهٔ آهنگ در دستگاه انجام نشد.') } finally { setSaving(false) }
  }
  const deleteTrack = async track => {
    if (removing !== track.id) { setRemoving(track.id); return }
    const index = tracks.findIndex(item => item.id === track.id)
    if (trackIndex === index) { audioRef.current?.pause(); setPlaying(false); setTrackIndex(0) }
    if (index < trackIndex) setTrackIndex(value => Math.max(0, value - 1))
    await removeUserTrack(track.id)
    URL.revokeObjectURL(objectUrls.current.get(track.id)); objectUrls.current.delete(track.id)
    setUserTracks(previous => previous.filter(item => item.id !== track.id))
    setRemoving(null)
  }

  return <section className="music-player" aria-label="موزیک پلیر Dreamy">
    <audio ref={audioRef} preload="metadata" onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onEnded={() => repeat ? (audioRef.current.currentTime = 0, audioRef.current.play()) : nextTrack()} onError={() => setError('فایل آهنگ بارگذاری نشد.')} />
    <div className="music-art-shell"><div className={`music-visualizer ${playing ? 'is-playing' : ''}`} aria-hidden="true">{[1,2,3,4,5].map(bar => <i key={bar}/>)}</div><img className={`music-art ${playing ? 'is-playing' : ''}`} src={current?.cover || '/moonlit-sakura-rooftop.png'} alt={`کاور ${current?.title || 'آهنگ'}`}/></div>
    <div className="music-info"><div className="music-kicker"><Music2 size={13}/> فضای موسیقی تو</div><b title={current?.title}>{current?.title}</b><span title={current?.artist}>{current?.artist}</span></div>
    <div className="music-progress"><div><span dir="ltr">{formatTime(currentTime)}</span><span dir="ltr">{formatTime(duration)}</span></div><input aria-label="جابه‌جایی در آهنگ" type="range" min="0" max={duration || 0} step=".1" value={Math.min(currentTime, duration || 0)} onChange={seek}/></div>
    <div className="music-controls"><button onClick={()=>setShuffle(value=>!value)} className={shuffle?'selected':''} aria-label="پخش تصادفی"><Shuffle size={16}/></button><button onClick={previousTrack} aria-label="آهنگ قبلی"><SkipForward size={19}/></button><button className="music-play" onClick={togglePlayback} aria-label={playing?'توقف آهنگ':'پخش آهنگ'}>{playing ? <Pause size={21} fill="currentColor"/> : <Play size={21} fill="currentColor"/>}</button><button onClick={nextTrack} aria-label="آهنگ بعدی"><SkipBack size={19}/></button><button onClick={()=>setRepeat(value=>!value)} className={repeat?'selected':''} aria-label="تکرار آهنگ"><Repeat2 size={16}/></button></div>
    <div className="music-volume"><Volume2 size={16}/><input aria-label="صدا" type="range" min="0" max="1" step=".05" value={volume} onChange={event=>setVolume(Number(event.target.value))}/></div>
    <div className="music-library-actions"><button onClick={()=>setPlaylistOpen(value=>!value)} aria-expanded={playlistOpen}><ListMusic size={17}/><span>فهرست</span>{playlistOpen?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button><button onClick={()=>setAddOpen(true)} aria-label="اضافه کردن آهنگ"><Plus size={18}/></button></div>
    {error && <p className="music-error">{error}</p>}
    {playlistOpen && <div className="music-playlist">{tracks.map((track, index) => <div className={`playlist-row ${index===trackIndex?'current':''}`} key={track.id}><button className="playlist-select" onClick={()=>playTrack(index)}><img src={track.cover || '/moonlit-sakura-rooftop.png'} alt=""/><span><b>{track.title}</b><small>{track.artist}</small></span>{index===trackIndex && <span className="playing-dot">●</span>}</button>{!track.builtIn && <button className={`playlist-delete ${removing===track.id?'confirm':''}`} onClick={()=>deleteTrack(track)} aria-label={removing===track.id?'تأیید حذف آهنگ':'حذف آهنگ'}>{removing===track.id ? <span>تأیید</span> : <Trash2 size={15}/>}</button>}</div>)}</div>}
    {/* Portal to <body>: the player card's backdrop-filter/overflow would otherwise trap and clip this fixed full-screen page inside the card. */}
    {addOpen && createPortal(<motion.div className="music-add-page" dir="rtl" role="dialog" aria-modal="true" aria-label="اضافه کردن آهنگ" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.22,ease:'easeOut'}}>
      <header className="music-add-head"><button type="button" className="music-add-back" onClick={()=>setAddOpen(false)} aria-label="بازگشت"><ArrowRight size={20}/></button><div><h2>اضافه کردن آهنگ</h2><p>آهنگ مورد علاقه‌ات را به فضای آرام خود اضافه کن.</p></div><span className="music-add-icon"><Music2 size={22}/></span></header>
      <form className="music-add-form" onSubmit={addTrack}>
        <label className="music-add-file"><input type="file" accept="audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/aac,.mp3,.wav,.m4a,.ogg,.aac" onChange={event=>chooseFile(event.target.files?.[0])}/><Upload size={26}/><b>{newFile ? newFile.name : 'انتخاب فایل آهنگ'}</b><small>{newFile ? 'برای تغییر فایل، دوباره لمس کن' : 'MP3، WAV، M4A یا OGG از گوشی‌ات'}</small></label>
        <label className="music-add-field">نام آهنگ<input value={draft.title} onChange={event=>setDraft(value=>({...value,title:event.target.value}))} placeholder="نام آهنگ"/></label>
        <label className="music-add-field">نام خواننده<input value={draft.artist} onChange={event=>setDraft(value=>({...value,artist:event.target.value}))} placeholder="نام خواننده"/></label>
        <label className="music-add-cover">{draft.cover ? <img src={draft.cover} alt="پیش‌نمایش کاور"/> : <FileMusic size={26}/>}<span><b>کاور سفارشی</b><small>اختیاری؛ یک عکس برای آهنگ انتخاب کن</small></span><input type="file" accept="image/*" onChange={event=>chooseCover(event.target.files?.[0])}/></label>
        {error && <p className="music-error">{error}</p>}
        <div className="music-add-actions"><button type="button" className="music-add-cancel" onClick={()=>setAddOpen(false)}>لغو</button><button type="submit" className="music-add-submit" disabled={saving || !newFile}>{saving?<LoaderCircle className="spin" size={17}/>:<Plus size={17}/>}افزودن به پلیر</button></div>
      </form>
    </motion.div>, document.body)}
  </section>
}
