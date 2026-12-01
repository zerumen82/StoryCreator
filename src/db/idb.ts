// Persistencia de imagenes en IndexedDB (evita cuota de localStorage).
// Las imagenes se guardan como dataUrl (string) en un object store 'images'.

const DB_NAME = 'storycreator'
const DB_VERSION = 1
const STORE = 'images'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function idbGetAllImages(): Promise<unknown[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const store = tx.objectStore(STORE)
    const req = store.getAll()
    tx.oncomplete = () => { db.close(); resolve(req.result || []) }
    tx.onabort = () => { db.close(); reject(tx.error || new Error('Lectura de imágenes cancelada')) }
    tx.onerror = () => { db.close(); reject(tx.error || req.error) }
  })
}

async function writeTransaction(action: (store: IDBObjectStore) => void): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); reject(tx.error || new Error('Escritura de imágenes cancelada')) }
      tx.onerror = () => { db.close(); reject(tx.error || new Error('Error al escribir imágenes')) }
      action(tx.objectStore(STORE))
    } catch (error) {
      db.close()
      reject(error)
    }
  })
}

export async function idbPutImage(image: unknown): Promise<void> {
  return writeTransaction((store) => { store.put(image) })
}

export async function idbDeleteImage(id: string): Promise<void> {
  return writeTransaction((store) => { store.delete(id) })
}

export async function idbClearImages(): Promise<void> {
  return writeTransaction((store) => { store.clear() })
}
