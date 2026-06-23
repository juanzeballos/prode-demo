import { describe, it, expect } from 'vitest'
import { sha256 } from './hash'

describe('sha256', () => {
  it('calcula el SHA-256 del contenido de un blob', async () => {
    const blob = new Blob(['abc'], { type: 'text/plain' })
    const hash = await sha256(blob)
    expect(hash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('blobs con el mismo contenido producen el mismo hash', async () => {
    const a = await sha256(new Blob(['mismo contenido']))
    const b = await sha256(new Blob(['mismo contenido']))
    expect(a).toBe(b)
  })

  it('blobs con contenido distinto producen hashes distintos', async () => {
    const a = await sha256(new Blob(['uno']))
    const b = await sha256(new Blob(['dos']))
    expect(a).not.toBe(b)
  })
})
