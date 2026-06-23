import type { Pick, EstadoJugada, JugadaAdmin } from '../data/types'
import { COLA_ADMIN } from '../data/mock'

export interface UploadResult {
  kind: 'ok' | 'dup' | 'invalid'
  title: string
  body: string
  fileName: string
  fileSize: number
  hash: string | null
}

export interface DemoState {
  picks: Record<string, Pick>
  metodo: 'transfer' | 'mp'
  jugadaEstado: EstadoJugada
  usedHashes: string[]
  lastUpload: UploadResult | null
  adminQueue: JugadaAdmin[]
}

export type Action =
  | { type: 'SET_PICK'; matchId: string; pick: Pick }
  | { type: 'CONFIRM' }
  | { type: 'SET_METHOD'; metodo: 'transfer' | 'mp' }
  | { type: 'SUBMIT_RECEIPT'; hash: string; fileName: string; fileSize: number }
  | { type: 'SUBMIT_INVALID'; reason: string; fileName: string; fileSize: number }
  | { type: 'RESET_UPLOAD' }
  | { type: 'ADMIN_APPROVE'; id: string }
  | { type: 'ADMIN_REJECT'; id: string; motivo: string }

export const initialState: DemoState = {
  picks: {},
  metodo: 'transfer',
  jugadaEstado: 'pago', // la demo de pago arranca con la jugada ya confirmada
  usedHashes: [],
  lastUpload: null,
  adminQueue: COLA_ADMIN.map((j) => ({ ...j })),
}

export function demoReducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'SET_PICK':
      return { ...state, picks: { ...state.picks, [action.matchId]: action.pick } }

    case 'CONFIRM':
      return { ...state, jugadaEstado: 'pago' }

    case 'SET_METHOD':
      return { ...state, metodo: action.metodo }

    case 'SUBMIT_INVALID':
      return {
        ...state,
        lastUpload: {
          kind: 'invalid',
          title: 'Archivo no válido',
          body: action.reason,
          fileName: action.fileName,
          fileSize: action.fileSize,
          hash: null,
        },
      }

    case 'SUBMIT_RECEIPT': {
      if (state.usedHashes.includes(action.hash)) {
        return {
          ...state,
          lastUpload: {
            kind: 'dup',
            title: 'Comprobante duplicado',
            body: 'Este comprobante ya fue usado en otra jugada. No se puede adjuntar el mismo dos veces. Tu jugada sigue pendiente de pago.',
            fileName: action.fileName,
            fileSize: action.fileSize,
            hash: action.hash,
          },
        }
      }
      return {
        ...state,
        jugadaEstado: 'verificacion',
        usedHashes: [...state.usedHashes, action.hash],
        lastUpload: {
          kind: 'ok',
          title: 'Comprobante recibido',
          body: 'Tu jugada pasó a <b>verificación</b>. La organización va a confirmar el pago y te avisamos.',
          fileName: action.fileName,
          fileSize: action.fileSize,
          hash: action.hash,
        },
      }
    }

    case 'RESET_UPLOAD':
      return { ...state, lastUpload: null }

    case 'ADMIN_APPROVE':
      return {
        ...state,
        adminQueue: state.adminQueue.map((j) =>
          j.id === action.id ? { ...j, state: 'pagada' } : j,
        ),
      }

    case 'ADMIN_REJECT':
      return {
        ...state,
        adminQueue: state.adminQueue.map((j) =>
          j.id === action.id ? { ...j, state: 'pend' } : j,
        ),
      }

    default:
      return state
  }
}
