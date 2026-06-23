import { describe, it, expect } from 'vitest'
import { demoReducer, initialState } from './demoReducer'

describe('demoReducer', () => {
  it('SET_PICK guarda el pronóstico de un partido', () => {
    const s = demoReducer(initialState, { type: 'SET_PICK', matchId: 'm0', pick: 'L' })
    expect(s.picks.m0).toBe('L')
  })

  it('progreso = cantidad de partidos con pick', () => {
    let s = initialState
    s = demoReducer(s, { type: 'SET_PICK', matchId: 'm0', pick: 'L' })
    s = demoReducer(s, { type: 'SET_PICK', matchId: 'm1', pick: 'E' })
    expect(Object.keys(s.picks)).toHaveLength(2)
  })

  it('SET_METHOD cambia el método de pago', () => {
    const s = demoReducer(initialState, { type: 'SET_METHOD', metodo: 'mp' })
    expect(s.metodo).toBe('mp')
  })

  it('SUBMIT_RECEIPT con hash nuevo pasa a verificación y registra el hash', () => {
    const s = demoReducer(initialState, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'comp.jpg', fileSize: 1024 })
    expect(s.jugadaEstado).toBe('verificacion')
    expect(s.usedHashes).toContain('abc')
    expect(s.lastUpload?.kind).toBe('ok')
  })

  it('SUBMIT_RECEIPT con hash repetido se rechaza y NO avanza el estado', () => {
    let s = demoReducer(initialState, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'a.jpg', fileSize: 10 })
    s = demoReducer(s, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'b.jpg', fileSize: 20 })
    expect(s.lastUpload?.kind).toBe('dup')
    expect(s.jugadaEstado).toBe('verificacion') // sigue como estaba tras el primer upload válido
    expect(s.usedHashes.filter((h) => h === 'abc')).toHaveLength(1)
  })

  it('ADMIN_APPROVE marca la jugada como pagada', () => {
    const s = demoReducer(initialState, { type: 'ADMIN_APPROVE', id: '0013-0427' })
    const j = s.adminQueue.find((x) => x.id === '0013-0427')
    expect(j?.state).toBe('pagada')
  })

  it('ADMIN_APPROVE es idempotente sobre una jugada ya pagada', () => {
    let s = demoReducer(initialState, { type: 'ADMIN_APPROVE', id: '0013-0388' })
    s = demoReducer(s, { type: 'ADMIN_APPROVE', id: '0013-0388' })
    const j = s.adminQueue.find((x) => x.id === '0013-0388')
    expect(j?.state).toBe('pagada')
  })

  it('ADMIN_REJECT devuelve la jugada a pendiente de pago', () => {
    const s = demoReducer(initialState, { type: 'ADMIN_REJECT', id: '0013-0427', motivo: 'Comprobante ilegible' })
    const j = s.adminQueue.find((x) => x.id === '0013-0427')
    expect(j?.state).toBe('pend')
  })
})
