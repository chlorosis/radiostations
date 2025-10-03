const API_URL = 'https://fi1.api.radio-browser.info/json/stations'
const DB_NAME = 'radioStationsDB'
const STORE_NAME = 'stations'
const META_STORE = 'meta'
const TEN_DAYS = 10 * 24 * 60 * 60 * 1000

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME)

    request.onupgradeneeded = (event) => {
      // Get a reference to the database being created or upgraded
      const db = event.target.result
      // If the "stations" store does not already exist, create it
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // Create the object store "stations" with "id" as the primary key
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        // Create an index for station names
        //  - "name" is the name of the index
        //  - 'name' is the property of the stored object to index
        //  - { unique: false } means many stations can share the same name
        store.createIndex('name', 'name', { unique: false })
        //  - multiEntry: true means each item in the array is treated as a separate key
        //    so you can query for one tag and match all stations that contain it
        store.createIndex('tags', 'tags', { unique: false, multiEntry: true })
      }

      // This store just holds small key-value pairs, like last fetch time
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' })
      }
    }

    request.onsuccess = (event) => resolve(event.target.result)

    request.onerror = (event) => reject(event.target.error)
  })
}

// Search by tag
export async function searchByTag(search_value) {
  const tag = search_value.toLowerCase()
  const db = await openDB()
  console.log('1')
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const index = tx.objectStore(STORE_NAME).index('tags')
    const req = index.getAll(tag)

    req.onsuccess = () => {
      const results = req.result
      console.log(`Found ${results.length} stations for tag "${tag}"`)
      resolve(results)
    }
    req.onerror = () => resolve([])
  })
}

async function getCacheDate(db) {
  return new Promise((resolve) => {
    const tx = db.transaction(META_STORE, 'readonly')
    const store = tx.objectStore(META_STORE)
    const req = store.get('lastFetch')
    req.onsuccess = () => resolve(req.result ? req.result.value : null)
    req.onerror = () => resolve(null)
  })
}

async function setCacheDate(db) {
  return new Promise((resolve) => {
    const tx = db.transaction(META_STORE, 'readwrite')
    tx.objectStore(META_STORE).put({ key: 'lastFetch', value: Date.now() })
    tx.oncomplete = () => resolve()
  })
}

async function clearStations(db) {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).clear()
    tx.oncomplete = () => resolve()
  })
}

async function saveStations(db, stations) {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    stations.forEach((s) => store.put(s))
    tx.oncomplete = () => resolve()
  })
}

async function getAllStations(db) {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.getAll()
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve([])
  })
}

async function fetchAndStoreStations(db) {
  console.log('Fetching fresh data...')
  const response = await fetch(API_URL)
  if (!response.ok) throw new Error(response.statusText)
  const data = await response.json()
  console.log('1')

  const stations = data.map((s) => ({
    id: s.stationuuid, // primary key
    name: s.name,
    url: s.url,
    tags: s.tags ? s.tags.split(',').map((t) => t.trim().toLowerCase()) : [],
  }))

  console.log('2')
  await clearStations(db)
  await saveStations(db, stations)
  await setCacheDate(db)
  return stations
}

export async function getStations() {
  const db = await openDB()
  const lastFetch = await getCacheDate(db)
  const now = Date.now()

  if (lastFetch && now - lastFetch < TEN_DAYS) {
    console.log('Using cached data')
    return getAllStations(db)
  } else {
    try {
      return await fetchAndStoreStations(db)
    } catch (err) {
      console.error('Error fetching stations:', err)
      return getAllStations(db)
    }
  }
}

// Initial load
getStations().then((stations) => {
  console.log('Stations loaded:', stations.length)
})
