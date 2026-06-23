export type Pick = 'L' | 'E' | 'V'

export type EstadoJugada =
  | 'borrador'
  | 'confirmada'
  | 'pago'
  | 'verificacion'
  | 'pagada'

export type EstadoAdmin = 'verif' | 'pend' | 'pagada'

/** [nombre, sigla] */
export type Equipo = [string, string]

export interface Partido {
  id: string
  local: Equipo
  visita: Equipo
}

export interface Zona {
  tag: string
  libre: string
  partidos: Partido[]
}

/** Una fila del historial del usuario (Mis jugadas). */
export interface JugadaHistorial {
  fecha: number
  folio: string
  monto: number
  /** estado mostrado en el chip */
  state: 'verif' | 'pagada' | 'pend' | 'exp'
  /** presente solo en fechas ya jugadas */
  aciertos?: number
  note?: string
  /** [sigla, pronostico, resultadoReal|null] */
  picks: [string, Pick, Pick | null][]
}

/** Una fila de la cola del admin. */
export interface JugadaAdmin {
  id: string
  who: string
  meta: string
  amount: number
  state: EstadoAdmin
  t: string
  grace: boolean
  bank?: string
  op?: string
  hash?: string
}
