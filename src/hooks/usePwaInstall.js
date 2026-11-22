import { useEffect, useState } from 'react'

export function usePwaInstall(){
  const [installEvent,setInstallEvent]=useState(null)
  const [installed,setInstalled]=useState(()=>window.matchMedia?.('(display-mode: standalone)').matches||window.navigator.standalone===true)
  useEffect(()=>{
    const before=(event)=>{event.preventDefault();setInstallEvent(event)}
    const done=()=>{setInstalled(true);setInstallEvent(null)}
    window.addEventListener('beforeinstallprompt',before);window.addEventListener('appinstalled',done)
    const media=window.matchMedia?.('(display-mode: standalone)');const check=()=>setInstalled(Boolean(media?.matches||window.navigator.standalone===true));media?.addEventListener?.('change',check)
    return()=>{window.removeEventListener('beforeinstallprompt',before);window.removeEventListener('appinstalled',done);media?.removeEventListener?.('change',check)}
  },[])
  const install=async()=>{if(!installEvent)return null;const event=installEvent;setInstallEvent(null);await event.prompt();return (await event.userChoice).outcome}
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)&&!window.MSStream
  return {installed,canPrompt:Boolean(installEvent),ios,install}
}
