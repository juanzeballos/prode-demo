import type { Zona, JugadaHistorial, JugadaAdmin } from './types'

/** Deadline de la Fecha 13 para el countdown: ~2d 14h 32m 8s desde el arranque. */
export const DEADLINE_OFFSET_MS = (2 * 24 * 3600 + 14 * 3600 + 32 * 60 + 8) * 1000

export const VALOR_JUGADA = 10000
export const FOLIO_ACTUAL = '0013-0427'

export const ZONAS: Zona[] = [
  {
    tag: 'Zona 1',
    libre: 'San Jerónimo',
    partidos: [
      { id: 'm0', local: ['Carcarañá', 'CAR'], visita: ['Cosmopolita', 'COS'] },
      { id: 'm1', local: ['Campaña', 'CAM'], visita: ['Correa', 'COR'] },
      { id: 'm2', local: ['El Porvenir del Norte', 'POR'], visita: ['Def. Sportsman', 'SPM'] },
    ],
  },
  {
    tag: 'Zona 2',
    libre: 'Unión C.S.D.',
    partidos: [
      { id: 'm3', local: ['Sport C. Cañadense', 'SCC'], visita: ['Barraca', 'BAR'] },
      { id: 'm4', local: ['Defensores', 'DEF'], visita: ['América', 'AME'] },
      { id: 'm5', local: ['Everton/Olimpia', 'EVE'], visita: ['N.O. Boys', 'NOB'] },
    ],
  },
  {
    tag: 'Zona 3',
    libre: 'Almafuerte',
    partidos: [
      { id: 'm6', local: ['Williams Kemmis', 'WK'], visita: ['Unión Tortugas', 'UT'] },
      { id: 'm7', local: ['Sportivo A. Club', 'SAC'], visita: ['Belgrano A.C.', 'BEL'] },
      { id: 'm8', local: ['Montes de Oca', 'MDO'], visita: ['Argentino A. Club', 'ARG'] },
    ],
  },
]

export const TOTAL_PARTIDOS = 9

export const HISTORIAL: JugadaHistorial[] = [
  {
    fecha: 13, folio: '0013-0427', monto: 10000, state: 'verif',
    note: 'En verificación · subiste el comprobante hace 3 min.',
    picks: [
      ['CAR', 'L', null], ['CAM', 'E', null], ['POR', 'L', null],
      ['SCC', 'L', null], ['DEF', 'V', null], ['EVE', 'E', null],
      ['WK', 'L', null], ['SAC', 'V', null], ['MDO', 'L', null],
    ],
  },
  {
    fecha: 12, folio: '0012-0381', monto: 10000, state: 'pagada', aciertos: 7,
    picks: [
      ['CAR', 'L', 'L'], ['COS', 'V', 'V'], ['CAM', 'E', 'E'],
      ['SCC', 'L', 'L'], ['DEF', 'L', 'E'], ['EVE', 'V', 'V'],
      ['WK', 'L', 'L'], ['SAC', 'E', 'V'], ['MDO', 'L', 'L'],
    ],
  },
  {
    fecha: 11, folio: '0011-0356', monto: 10000, state: 'pagada', aciertos: 5,
    picks: [
      ['POR', 'L', 'E'], ['COR', 'V', 'V'], ['CAM', 'L', 'L'],
      ['BAR', 'V', 'V'], ['AME', 'E', 'L'], ['NOB', 'L', 'L'],
      ['UT', 'E', 'V'], ['BEL', 'L', 'L'], ['ARG', 'V', 'E'],
    ],
  },
  {
    fecha: 10, folio: '0010-0312', monto: 10000, state: 'exp',
    note: 'Expirada · no llegó el pago antes del cierre.',
    picks: [
      ['CAR', 'L', null], ['COS', 'E', null], ['POR', 'V', null],
      ['SCC', 'L', null], ['DEF', 'L', null], ['EVE', 'E', null],
      ['WK', 'V', null], ['SAC', 'L', null], ['MDO', 'E', null],
    ],
  },
  {
    fecha: 9, folio: '0009-0288', monto: 10000, state: 'pagada', aciertos: 6,
    picks: [
      ['COR', 'L', 'L'], ['CAM', 'V', 'V'], ['POR', 'E', 'E'],
      ['BAR', 'L', 'V'], ['DEF', 'L', 'L'], ['NOB', 'E', 'E'],
      ['WK', 'L', 'L'], ['UT', 'V', 'L'], ['ARG', 'L', 'L'],
    ],
  },
]

export const COLA_ADMIN: JugadaAdmin[] = [
  { id: '0013-0427', who: 'Juan Pérez', meta: '@juanp · transferencia', amount: 10000, state: 'verif', t: 'hace 3 min', grace: false, bank: 'Banco Macro', op: '#48820315', hash: 'a3f1b07e44d29c2b' },
  { id: '0013-0419', who: 'Lucía Gómez', meta: '@lugomez · transferencia', amount: 10000, state: 'verif', t: 'hace 11 min', grace: false, bank: 'Banco Galicia', op: '#77120944', hash: '9d22ac0188fe4471' },
  { id: '0013-0402', who: 'Marcelo Ruiz', meta: '@mruiz · transferencia', amount: 10000, state: 'verif', t: 'hace 26 min', grace: true, bank: 'Banco Nación', op: '#10298833', hash: '5e88f3b9c0a17d60' },
  { id: '0013-0431', who: 'Sofía Díaz', meta: '@sofidiaz · —', amount: 10000, state: 'pend', t: 'hace 1 min', grace: false },
  { id: '0013-0430', who: 'Pablo Sosa', meta: '@psosa · —', amount: 10000, state: 'pend', t: 'hace 8 min', grace: false },
  { id: '0013-0388', who: 'Andrea Luna', meta: '@aluna · MercadoPago', amount: 10000, state: 'pagada', t: 'hace 1 h', grace: false },
  { id: '0013-0377', who: 'Diego Funes', meta: '@dfunes · transferencia', amount: 10000, state: 'pagada', t: 'hace 2 h', grace: false },
]
