import { useState } from 'react'
import './facilBase.css'
import './MisJugadasScreen.css'
import { HISTORIAL } from '../data/mock'
import type { Pick } from '../data/types'

function pickLabel(p: Pick): string {
  if (p === 'L') return 'Gana el local'
  if (p === 'V') return 'Gana la visita'
  return 'Empate'
}

export function MisJugadasScreen() {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="facil">
      <div className="wrap">
        <div className="masthead">
          <div className="masthead-top">
            <div className="escudo">LCF</div>
            <div><div className="eyebrow">Liga Cañadense</div><div className="wordmark">Mis jugadas</div></div>
          </div>
        </div>

        <div className="season">
          <div className="row">
            <div className="pos">12°</div>
            <div>
              <div className="txt">Vas <b>12° entre 124 jugadores</b></div>
              <div className="sub">38 puntos en lo que va del Apertura 2026 · 5 jugadas</div>
            </div>
          </div>
        </div>

        <div className="list">
          {HISTORIAL.map((j) => {
            const played = typeof j.aciertos === 'number'
            const isOpen = open === j.folio

            let status: React.ReactNode
            let extra: React.ReactNode
            if (j.state === 'pagada') {
              status = <span className="status s-ok"><span className="si">✅</span> Pagada</span>
              extra = <>Acertaste <b>{j.aciertos} de 9</b> partidos</>
            } else if (j.state === 'exp') {
              status = <span className="status s-exp"><span className="si">⌛</span> No entró</span>
              extra = 'No se pagó a tiempo'
            } else {
              status = <span className="status s-wait"><span className="si">⏳</span> En revisión</span>
              extra = 'Esperando que confirmemos tu pago'
            }

            return (
              <div className={`card${isOpen ? ' open' : ''}`} key={j.folio}>
                <button
                  className="card-row"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : j.folio)}
                >
                  <div className="fecha"><div className="ft">Fecha</div><div className="fn">{j.fecha}</div></div>
                  <div className="cmid">{status}<div className="extra">{extra}</div></div>
                  <div className="chev">▾</div>
                </button>
                <div className="detail">
                  <div className="dl">{played ? 'Tus pronósticos (✔ acertaste · ✘ erraste)' : 'Tus pronósticos'}</div>
                  {j.picks.map(([sigla, pick, res], idx) => {
                    const cls = res === null ? '' : pick === res ? 'hit' : 'miss'
                    const mark = res === null ? '' : pick === res ? '✔' : '✘'
                    return (
                      <div className={`pick ${cls}`} key={idx}>
                        <span className="pg">{sigla}</span>
                        <span className="pr">{pickLabel(pick)}</span>
                        <span className="pm">{mark}</span>
                      </div>
                    )
                  })}
                  {j.note && <div className={`note${j.state === 'exp' ? ' warn' : ''}`}>{j.note}</div>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
