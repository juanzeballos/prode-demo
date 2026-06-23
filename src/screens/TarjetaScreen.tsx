import { useState } from 'react'
import './TarjetaScreen.css'
import { Boleta } from '../components/Boleta'
import { Masthead } from '../components/Masthead'
import { Countdown } from '../components/Countdown'
import { Toast } from '../components/Toast'
import { ZONAS, TOTAL_PARTIDOS, VALOR_JUGADA, FOLIO_ACTUAL } from '../data/mock'
import type { Pick } from '../data/types'
import type { DemoState, Action } from '../state/demoReducer'

export function TarjetaScreen({
  state,
  dispatch,
  onConfirm,
}: {
  state: DemoState
  dispatch: React.Dispatch<Action>
  onConfirm: () => void
}) {
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: '', show: false })
  const done = Object.keys(state.picks).length
  const completo = done >= TOTAL_PARTIDOS

  function flashToast(msg: string) {
    setToast({ msg, show: true })
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 1800)
  }

  return (
    <>
      <Boleta>
        <Masthead
          eyebrow="Liga Cañadense de Fútbol"
          title={<>Prode<small>Pronóstico Oficial · Primera</small></>}
          perf
        >
          <div className="stub">
            <div>
              <div className="k">Apertura 2026 · Fecha 13</div>
              <div className="folio">N° {FOLIO_ACTUAL}</div>
            </div>
            <div className="countdown">
              <div className="k">Cierra en</div>
              <div className="timer"><Countdown /></div>
            </div>
          </div>
        </Masthead>

        <div className="intro">
          <p>Marcá tu pronóstico en cada partido. <b>L</b> gana el local, <b>E</b> empate, <b>V</b> gana el visitante.</p>
          <div className="progress">
            <div className="lbl">Cargados</div>
            <div className="num"><span>{done}</span>/{TOTAL_PARTIDOS}</div>
          </div>
        </div>

        {ZONAS.map((z) => (
          <div className="zona" key={z.tag}>
            <div className="zona-head">
              <span className="zona-tag">{z.tag}</span>
              <span className="zona-libre">Libre · <b>{z.libre}</b></span>
            </div>
            {z.partidos.map((p) => {
              const pick = state.picks[p.id]
              return (
                <div className="match" key={p.id}>
                  <div className="teams">
                    <div className={`team home${pick === 'L' ? ' win' : ''}`}>
                      <span className="crest">{p.local[1]}</span>
                      <span className="name">{p.local[0]}</span>
                    </div>
                    <span className="vs">vs</span>
                    <div className={`team away${pick === 'V' ? ' win' : ''}`}>
                      <span className="crest">{p.visita[1]}</span>
                      <span className="name">{p.visita[0]}</span>
                    </div>
                  </div>
                  <div className="lev">
                    {(['L', 'E', 'V'] as Pick[]).map((opt) => (
                      <button
                        key={opt}
                        className={`opt${pick === opt ? ' sel' : ''}`}
                        onClick={() => dispatch({ type: 'SET_PICK', matchId: p.id, pick: opt })}
                      >
                        {opt}
                        <span className="cap">{opt === 'L' ? 'Local' : opt === 'E' ? 'Empate' : 'Visita'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ))}

        <div className="closing-note">
          Podés guardar el borrador y volver antes del cierre.<br />La jugada se confirma con el pago.
        </div>
      </Boleta>

      <div className="footer">
        <div className="footer-inner">
          <div className="monto">
            <div className="lbl">Valor</div>
            <div className="val">${VALOR_JUGADA.toLocaleString('es-AR')}</div>
          </div>
          <div className="actions">
            <button className="btn btn-ghost" onClick={() => flashToast('Borrador guardado')}>Guardar borrador</button>
            <button className="btn btn-primary" disabled={!completo} onClick={onConfirm}>Confirmar jugada</button>
          </div>
        </div>
      </div>

      <Toast message={toast.msg} show={toast.show} />
    </>
  )
}
