import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { achievementMissions } from '../data/achievementConfig.js'
import { readStore, tehranDay, writeStore } from '../utils/storageUtils.js'

const KEYS = { awards: 'dreamy_achievements', logins: 'dreamy_login_history', study: 'dreamy_study_history', tests: 'dreamy_test_history' }
const load = () => ({ awards: readStore(KEYS.awards, []), logins: readStore(KEYS.logins, []), study: readStore(KEYS.study, []), tests: readStore(KEYS.tests, []) })
const consecutiveDays = (days) => {
  if (!days.length) return 0
  const sorted = [...new Set(days)].sort().reverse()
  const today=tehranDay()
  const yesterdayDate=new Date(`${today}T12:00:00Z`);yesterdayDate.setUTCDate(yesterdayDate.getUTCDate()-1)
  const yesterday=yesterdayDate.toISOString().slice(0,10)
  if(sorted[0]!==today&&sorted[0]!==yesterday)return 0
  let count = 1
  for (let i=1;i<sorted.length;i++) {
    const before = new Date(`${sorted[i-1]}T12:00:00Z`); before.setUTCDate(before.getUTCDate()-1)
    if (before.toISOString().slice(0,10) !== sorted[i]) break
    count++
  }
  return count
}

export function useAchievements() {
  const [data, setData] = useState(load)
  const [celebrationQueue, setCelebrationQueue] = useState([])
  const seenAwards=useRef(new Set(data.awards.map(award=>award.id)))
  const today = tehranDay()
  useEffect(() => { writeStore(KEYS.awards,data.awards); writeStore(KEYS.logins,data.logins); writeStore(KEYS.study,data.study); writeStore(KEYS.tests,data.tests) }, [data])
  useEffect(()=>{
    const fresh=data.awards.filter(award=>!seenAwards.current.has(award.id))
    if(!fresh.length)return
    fresh.forEach(award=>seenAwards.current.add(award.id))
    setCelebrationQueue(queue=>[...queue,...fresh.map(award=>({type:'mission',reward:award.reward}))])
  },[data.awards])

  const claimEligible = useCallback((next) => {
    const day = tehranDay()
    const studyToday = next.study.filter(item=>item.day===day)
    const testsToday = next.tests.filter(item=>item.day===day).reduce((sum,item)=>sum+item.count,0)
    const studyMinutes = studyToday.reduce((sum,item)=>sum+item.minutes,0)
    const lessons = new Set(studyToday.map(item=>item.lesson.trim().toLocaleLowerCase())).size
    const streak = consecutiveDays(next.logins)
    const awards = [...next.awards]
    let newAward = null
    for (const mission of achievementMissions.filter(item=>!item.needsConfirmation)) {
      const eligible = mission.kind==='loginDaily' ? next.logins.includes(day)
        : mission.kind==='loginStreak' ? streak>=mission.target
        : mission.kind==='studyDaily' ? lessons>=mission.target && studyMinutes>=mission.minMinutes
        : mission.kind==='testDaily' ? testsToday>=mission.target : false
      if (!eligible) continue
      const id = `${mission.id}:${mission.period==='daily'?day:'once'}`
      if (awards.some(award=>award.id===id)) continue
      newAward={id,missionId:mission.id,reward:mission.reward,claimedAt:Date.now()}
      awards.push(newAward)
    }
    return { ...next, awards, newAward }
  }, [])

  const recordLogin = useCallback(() => {
    setData(current=>{
      const day=tehranDay()
      if(current.logins.includes(day)) return current
      const result=claimEligible({...current,logins:[...current.logins,day]})
      return result
    })
  },[claimEligible])
  useEffect(()=>{recordLogin()},[recordLogin])

  const recordStudy = useCallback(({lesson,minutes})=>{
    const item={id:crypto.randomUUID(),lesson:lesson.trim(),minutes:Number(minutes),day:tehranDay(),createdAt:Date.now()}
    setData(current=>claimEligible({...current,study:[item,...current.study]}))
  },[claimEligible])
  const recordTests = useCallback((count)=>{
    const item={id:crypto.randomUUID(),count:Number(count),day:tehranDay(),createdAt:Date.now()}
    setData(current=>claimEligible({...current,tests:[item,...current.tests]}))
  },[claimEligible])
  const dismissCelebration=()=>setCelebrationQueue(queue=>queue.slice(1))
  const streak=consecutiveDays(data.logins)
  const studyToday=data.study.filter(item=>item.day===today)
  const testsToday=data.tests.filter(item=>item.day===today).reduce((sum,item)=>sum+item.count,0)
  const stats=useMemo(()=>({ medals:data.awards.reduce((sum,award)=>sum+award.reward,0), streak, lessons:new Set(studyToday.map(item=>item.lesson.toLocaleLowerCase())).size, minutes:studyToday.reduce((sum,item)=>sum+item.minutes,0), tests:testsToday, awards:data.awards }),[data,streak,studyToday,testsToday])
  return {stats,data,recordStudy,recordTests,celebration:celebrationQueue[0]||null,dismissCelebration}
}
