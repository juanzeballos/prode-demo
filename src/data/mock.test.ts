import { describe, it, expect } from 'vitest'
import { ZONAS, TOTAL_PARTIDOS, HISTORIAL, COLA_ADMIN, FOLIO_ACTUAL } from './mock'

describe('mock data', () => {
  it('hay 3 zonas con 3 partidos cada una = 9', () => {
    expect(ZONAS).toHaveLength(3)
    const total = ZONAS.reduce((n, z) => n + z.partidos.length, 0)
    expect(total).toBe(TOTAL_PARTIDOS)
    expect(total).toBe(9)
  })

  it('cada partido tiene id único', () => {
    const ids = ZONAS.flatMap((z) => z.partidos.map((p) => p.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('el historial tiene 5 jugadas e incluye una expirada y una en verificación', () => {
    expect(HISTORIAL).toHaveLength(5)
    expect(HISTORIAL.some((j) => j.state === 'exp')).toBe(true)
    expect(HISTORIAL.some((j) => j.state === 'verif')).toBe(true)
  })

  it('la cola admin tiene 7 jugadas y 3 en verificación', () => {
    expect(COLA_ADMIN).toHaveLength(7)
    expect(COLA_ADMIN.filter((j) => j.state === 'verif')).toHaveLength(3)
  })

  it('el folio actual está en historial y en la cola admin', () => {
    expect(HISTORIAL.some((j) => j.folio === FOLIO_ACTUAL)).toBe(true)
    expect(COLA_ADMIN.some((j) => j.id === FOLIO_ACTUAL)).toBe(true)
  })
})
