import { useState } from 'react'
import { readStore, writeStore } from '../utils/storageUtils.js'

export function useUserProfile(){
  const [profile,setProfile]=useState(()=>readStore('dreamy_user_profile',null))
  const saveName=(value)=>{
    const name=String(value??'').trim().slice(0,32)
    if(!name)return {ok:false,error:'نام نمی‌تواند خالی باشد.'}
    const now=Date.now();const next={name,createdAt:profile?.createdAt||now,updatedAt:now}
    if(!writeStore('dreamy_user_profile',next))return {ok:false,error:'ذخیره‌سازی در این مرورگر در دسترس نیست.'}
    setProfile(next);return {ok:true}
  }
  return {profile,saveName}
}
