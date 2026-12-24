// Node logic tests for calendar events + backup round-trip.
// Run: npm test
import assert from 'node:assert/strict'
import moment from 'jalali-moment'
import {
  parseJalaliKey, daysInJalaliMonth, eventDateTime, eventReminderAt,
  normalizeEvent, upcomingEvents, pastEvents, formatEventDate,
} from '../src/utils/eventUtils.js'
import { collectBackup, validateBackup, applyBackup, mergeBackupData } from '../src/utils/backup.js'

let passed = 0
const check = (name, fn) => { fn(); passed += 1; console.log(`ok - ${name}`) }

// Jalali conversion: 5 Dey 1404 == 26 Dec 2025 (local).
check('jalali date converts to the right Gregorian day', () => {
  const at = eventDateTime({ date: '1404-10-5', time: '18:30' })
  assert.equal(at.getFullYear(), 2025)
  assert.equal(at.getMonth(), 11)
  assert.equal(at.getDate(), 26)
  assert.equal(at.getHours(), 18)
  assert.equal(at.getMinutes(), 30)
})

check('esfand length: 29 in 1404, 30 in leap 1403', () => {
  assert.equal(daysInJalaliMonth(1404, 12), 29)
  assert.equal(daysInJalaliMonth(1403, 12), 30)
  assert.equal(parseJalaliKey('1404-12-30'), null)
  assert.deepEqual(parseJalaliKey('1403-12-30'), { year: 1403, month: 12, day: 30 })
})

check('reminder presets compute the right local times', () => {
  const base = { date: '1404-10-5', time: '18:30' }
  const sameDay = new Date(eventReminderAt({ ...base, reminder: 'same-day' }))
  assert.equal(sameDay.getDate(), 26); assert.equal(sameDay.getHours(), 9)
  const dayBefore = new Date(eventReminderAt({ ...base, reminder: 'day-before' }))
  assert.equal(dayBefore.getDate(), 25); assert.equal(dayBefore.getHours(), 9)
  const hourBefore = new Date(eventReminderAt({ ...base, reminder: 'hour-before' }))
  assert.equal(hourBefore.getDate(), 26); assert.equal(hourBefore.getHours(), 17); assert.equal(hourBefore.getMinutes(), 30)
  assert.equal(eventReminderAt({ ...base, reminder: 'none' }), null)
  // No time set: hour-before assumes a 09:00 start.
  const noTime = new Date(eventReminderAt({ date: '1404-10-5', time: '', reminder: 'hour-before' }))
  assert.equal(noTime.getHours(), 8)
})

check('upcoming filters past days and sorts by start; today stays', () => {
  const now = moment('1404-10-5 20:00', 'jYYYY-jM-jD HH:mm').toDate()
  const events = [
    { id: 'c', title: 'later', date: '1404-10-20', time: '' },
    { id: 'a', title: 'past', date: '1404-10-4', time: '10:00' },
    { id: 'b', title: 'today earlier time', date: '1404-10-5', time: '08:00' },
    { id: 'd', title: 'tomorrow', date: '1404-10-6', time: '09:00' },
  ]
  assert.deepEqual(upcomingEvents(events, now).map(e => e.id), ['b', 'd', 'c'])
  assert.deepEqual(pastEvents(events, now).map(e => e.id), ['a'])
})

check('normalize fills defaults and re-arms a missing reminder', () => {
  const e = normalizeEvent({ title: 'تولد', date: '1404-10-5', reminder: 'same-day' })
  assert.ok(e.id); assert.equal(e.time, ''); assert.ok(e.reminderAt)
  const dismissed = normalizeEvent({ title: 'x', date: '1404-10-5', reminder: 'none', reminderAt: null })
  assert.equal(dismissed.reminderAt, null)
  assert.match(formatEventDate({ date: '1404-10-5' }), /۵ دی ۱۴۰۴/)
})

// Backup round-trip with an in-memory storage shim.
const memoryStorage = (initial = {}) => {
  const map = new Map(Object.entries(initial))
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    dump: () => Object.fromEntries(map),
  }
}
const wrap = data => JSON.stringify({ version: 1, data })

check('backup includes events and merge/replace restore them', () => {
  const source = memoryStorage({
    dreamy_tasks: wrap([{ id: 't1', title: 'کار' }]),
    dreamy_events: wrap([{ id: 'e1', title: 'رویداد', date: '1404-10-5' }]),
  })
  const backup = collectBackup(source)
  const result = validateBackup(backup)
  assert.equal(result.ok, true); assert.equal(result.eventCount, 1); assert.equal(result.taskCount, 1)

  const target = memoryStorage({ dreamy_events: wrap([{ id: 'e2', title: 'قدیمی', date: '1404-10-6' }]) })
  applyBackup(backup.data, 'merge', target)
  assert.deepEqual(JSON.parse(target.getItem('dreamy_events')).data.map(e => e.id).sort(), ['e1', 'e2'])

  const target2 = memoryStorage({ dreamy_events: wrap([{ id: 'e2', title: 'قدیمی', date: '1404-10-6' }]) })
  applyBackup(backup.data, 'replace', target2)
  assert.deepEqual(JSON.parse(target2.getItem('dreamy_events')).data.map(e => e.id), ['e1'])
})

check('old backup without events still validates and imports', () => {
  const old = { app: 'dreamy-to-do', formatVersion: 1, exportedAt: '2025-01-01T00:00:00Z',
    data: { dreamy_tasks: { version: 1, data: [{ id: 't9', title: 'قدیمی' }] } } }
  const result = validateBackup(old)
  assert.equal(result.ok, true); assert.equal(result.eventCount, 0)
  const target = memoryStorage({ dreamy_events: wrap([{ id: 'keep', title: 'بمان', date: '1404-10-5' }]) })
  applyBackup(old.data, 'merge', target)
  assert.deepEqual(JSON.parse(target.getItem('dreamy_events')).data.map(e => e.id), ['keep'])
  assert.equal(validateBackup({ app: 'dreamy-to-do', data: { dreamy_events: { version: 1, data: 'خراب' } } }).ok, false)
})

check('merge keeps both sides by id', () => {
  const merged = mergeBackupData(
    { dreamy_events: { version: 1, data: [{ id: 'a' }] } },
    { dreamy_events: { version: 1, data: [{ id: 'b' }] } },
  )
  assert.deepEqual(merged.dreamy_events.data.map(e => e.id), ['a', 'b'])
})

console.log(`\n${passed} tests passed`)
