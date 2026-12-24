// Backup / restore for all Dreamy To-Do data kept in localStorage.
// Music files live in IndexedDB and are intentionally not included.
export const BACKUP_KEYS = [
  'dreamy_tasks',
  'dreamy_events',
  'dreamy_user_profile',
  'dreamy_theme',
  'dreamy_achievements',
  'dreamy_login_history',
  'dreamy_study_history',
  'dreamy_test_history',
  'dreamy_focus_seconds',
  'dreamy_focus_duration',
  'dreamy_focus_sessions',
]
export const SNAPSHOT_KEY = 'dreamy_pre_import_snapshot'
export const LAST_BACKUP_KEY = 'dreamy_last_backup'

export function collectBackup(storage = localStorage) {
  const data = {}
  for (const key of BACKUP_KEYS) {
    const raw = storage.getItem(key)
    if (raw == null) continue
    try { data[key] = JSON.parse(raw) } catch { /* skip unreadable entry */ }
  }
  return { app: 'dreamy-to-do', formatVersion: 1, exportedAt: new Date().toISOString(), data }
}

export function validateBackup(parsed) {
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'فایل پشتیبان خوانا نیست.' }
  if (parsed.app !== 'dreamy-to-do' || !parsed.data || typeof parsed.data !== 'object') {
    return { ok: false, error: 'این فایل، پشتیبان Dreamy To-Do نیست.' }
  }
  const keys = Object.keys(parsed.data).filter(k => BACKUP_KEYS.includes(k))
  if (!keys.length) return { ok: false, error: 'در این فایل داده‌ای برای بازیابی پیدا نشد.' }
  const tasks = parsed.data.dreamy_tasks?.data
  if (tasks !== undefined && !Array.isArray(tasks)) return { ok: false, error: 'فهرست کارهای فایل پشتیبان سالم نیست.' }
  // Older backups have no events key at all; that must still import fine.
  const events = parsed.data.dreamy_events?.data
  if (events !== undefined && !Array.isArray(events)) return { ok: false, error: 'فهرست رویدادهای فایل پشتیبان سالم نیست.' }
  return { ok: true, keys, taskCount: Array.isArray(tasks) ? tasks.length : 0, eventCount: Array.isArray(events) ? events.length : 0, exportedAt: parsed.exportedAt || null }
}

const unwrap = entry => (entry && typeof entry === 'object' && 'data' in entry ? entry.data : entry)
const wrap = data => ({ version: 1, data })

// Merge: union of tasks/achievements/history by identity; imported scalar
// settings win only when present. Nothing existing is dropped.
export function mergeBackupData(current, imported) {
  const merged = { ...current }
  for (const key of BACKUP_KEYS) {
    if (!(key in imported)) continue
    const cur = unwrap(current[key])
    const imp = unwrap(imported[key])
    if (Array.isArray(cur) && Array.isArray(imp)) {
      const identity = item => (item && typeof item === 'object' ? item.id || JSON.stringify(item) : String(item))
      const byId = new Map(cur.map(item => [identity(item), item]))
      for (const item of imp) byId.set(identity(item), item)
      merged[key] = wrap([...byId.values()])
    } else {
      merged[key] = imported[key]
    }
  }
  return merged
}

export function applyBackup(backupData, mode, storage = localStorage) {
  // Snapshot current state first so the import can be undone.
  const snapshot = collectBackup(storage)
  storage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot))
  const current = {}
  for (const key of BACKUP_KEYS) {
    const raw = storage.getItem(key)
    if (raw != null) { try { current[key] = JSON.parse(raw) } catch { /* ignore */ } }
  }
  const next = mode === 'merge' ? mergeBackupData(current, backupData) : { ...current, ...pickKnown(backupData) }
  for (const [key, value] of Object.entries(next)) {
    if (BACKUP_KEYS.includes(key)) storage.setItem(key, JSON.stringify(value))
  }
  return snapshot
}

function pickKnown(data) {
  return Object.fromEntries(Object.entries(data).filter(([k]) => BACKUP_KEYS.includes(k)))
}

export function restoreSnapshot(storage = localStorage) {
  const raw = storage.getItem(SNAPSHOT_KEY)
  if (!raw) return false
  try {
    const snapshot = JSON.parse(raw)
    if (!validateBackup(snapshot).ok && !snapshot?.data) return false
    for (const key of BACKUP_KEYS) {
      if (key in snapshot.data) storage.setItem(key, JSON.stringify(snapshot.data[key]))
      else storage.removeItem(key)
    }
    storage.removeItem(SNAPSHOT_KEY)
    return true
  } catch { return false }
}

export function hasSnapshot(storage = localStorage) {
  try { return Boolean(storage.getItem(SNAPSHOT_KEY)) } catch { return false }
}
