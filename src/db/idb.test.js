import { afterEach, describe, expect, it, vi } from 'vitest'
import { idbPutImage } from './idb.ts'

afterEach(() => vi.unstubAllGlobals())

describe('IndexedDB transaction completion', () => {
  it('rejects if the transaction aborts after the request was accepted', async () => {
    const transaction = {
      error: null,
      objectStore: () => ({ put: () => ({}) }),
      oncomplete: null,
      onabort: null,
      onerror: null,
    }
    const database = { transaction: () => transaction, close: vi.fn() }
    const openRequest = { result: null, onsuccess: null, onerror: null }
    vi.stubGlobal('indexedDB', {
      open: () => {
        queueMicrotask(() => {
          openRequest.result = database
          openRequest.onsuccess()
        })
        return openRequest
      },
    })

    const operation = idbPutImage({ id: 'image-1' })
    await vi.waitFor(() => expect(transaction.onabort).toBeTypeOf('function'))
    let resolved = false
    operation.then(() => { resolved = true }, () => {})
    await Promise.resolve()
    expect(resolved).toBe(false)

    transaction.error = new Error('transaction aborted')
    transaction.onabort()
    await expect(operation).rejects.toThrow('transaction aborted')
    expect(database.close).toHaveBeenCalled()
  })
})
