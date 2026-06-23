import { useState } from 'react'
import './MisJugadasScreen.css'
import { Masthead } from '../components/Masthead'
import { StateChip } from '../components/StateChip'
import { PickChip } from '../components/PickChip'
import { HISTORIAL } from '../data/mock'

export function MisJugadasScreen() {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="wrap">
      <Masthead eyebrow="Liga Cañadense · Prode" title="Mis jugadas" variant="title" />

      <div className="season">
        <div className="cell"><div className="k">Temporada</div><div className="v">Apertura<small> '26</small></div></div>
        <div className="cell"><div className="k">Puntos</div><div className="v gold">38</div></div>
        <div className="cell"><div className="k">Posición</div><div className="v">12°<small>/124</small></div></div>
        <div className="cell"><div className="k">Jugadas</div><div className="v">5</div></div>
      </div>

      <div className="stubs">
        {HISTORIAL.map((j) => {
          const played = typeof j.aciertos === 'number'
          const isOpen = open === j.folio
          return (
            <div className={`stub${isOpen ? ' open' : ''}`} key={j.folio}>
              <div className="stub-row" onClick={() => setOpen(isOpen ? null : j.folio)}>
                <div className="stub-tab"><div className="ft">Fecha</div><div className="fn">{j.fecha}</div></div>
                <div className="stub-main">
                  <div className="stub-head">
                    <span className="stub-folio">N° {j.folio}</span>
                    <span className="stub-monto">${j.monto.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="stub-mid">
                    <StateChip state={j.state} />
                    <span className="stub-aciertos">
                      {played ? <><b>{j.aciertos}</b> de 9 aciertos</> : '9 pronósticos cargados'}
                    </span>
                    <span className="expand-ic">▾</span>
                  </div>
                </div>
                {played && (
                  <div className={`sello${(j.aciertos ?? 0) >= 6 ? ' hi' : ''}`}>
                    <div className="n">{j.aciertos}/9</div>
                    <div className="l">Aciertos</div>
                  </div>
                )}
              </div>
              <div className="detail">
                <div className="detail-label">{played ? 'Tus pronósticos · acierto / fallo' : 'Tus pronósticos'}</div>
                <div className="picks-grid">
                  {j.picks.map(([sigla, pick, res], i) => (
                    <PickChip key={i} sigla={sigla} pick={pick} resultado={res} />
                  ))}
                </div>
                {j.note && <div className={`detail-note${j.state === 'exp' ? ' reject' : ''}`}>{j.note}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
