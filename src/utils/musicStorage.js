const DB_NAME = 'dreamy-music-library'
const STORE_NAME = 'tracks'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function transact(mode, action) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = action(db.transaction(STORE_NAME, mode).objectStore(STORE_NAME))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).finally(() => db.close())
}

export const loadUserTracks = () => transact('readonly', store => store.getAll())
export const saveUserTrack = track => transact('readwrite', store => store.put(track))
export const removeUserTrack = id => transact('readwrite', store => store.delete(id))
