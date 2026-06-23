import { useEffect, useState } from 'react'
import './facilBase.css'
import './TarjetaScreen.css'
import { ZONAS, TOTAL_PARTIDOS, VALOR_JUGADA, DEADLINE_OFFSET_MS } from '../data/mock'
import type { Pick } from '../data/types'
import type { DemoState, Action } from '../state/demoReducer'

const PARTIDOS = ZONAS.flatMap((z) => z.partidos.map((p) => ({ ...p, zona: z.tag })))

function pickText(idx: number, k: Pick): string {
  const p = PARTIDOS[idx]
  if (k === 'L') return 'Gana ' + p.local[0]
  if (k === 'V') return 'Gana ' + p.visita[0]
  return 'Empate'
}

export function TarjetaScreen({
  state,
  dispatch,
  onConfirm,
}: {
  state: DemoState
  dispatch: React.Dispatch<Action>
  onConfirm: () => void
}) {
  const [i, setI] = useState(0)
  const [review, setReview] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  // reloj en palabras ("faltan 2d 14h")
  const [deadline] = useState(() => Date.now() + DEADLINE_OFFSET_MS)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(id)
  }, [])
  const secs = Math.max(0, Math.floor((deadline - now) / 1000))
  const dd = Math.floor(secs / 86400)
  const hh = Math.floor((secs % 86400) / 3600)
  const faltan = dd > 0 ? `faltan ${dd}d ${hh}h` : `faltan ${hh}h`

  const done = Object.keys(state.picks).length
  const p = PARTIDOS[i]
  const pick = state.picks[p.id]

  function choose(k: Pick) {
    dispatch({ type: 'SET_PICK', matchId: p.id, pick: k })
  }
  function next() {
    if (!pick) return
    if (i < TOTAL_PARTIDOS - 1) {
      setI(i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setReview(true)
    }
  }
  function back() {
    if (review) { setReview(false); return }
    if (i > 0) setI(i - 1)
  }
  function goTo(idx: number) {
    setReview(false)
    setI(idx)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const choices: { k: Pick; ic: string; big: string; sub: string }[] = [
    { k: 'L', ic: p.local[1], big: 'Gana ' + p.local[0], sub: 'Equipo local' },
    { k: 'E', ic: '=', big: 'Empate', sub: 'Ninguno gana' },
    { k: 'V', ic: p.visita[1], big: 'Gana ' + p.visita[0], sub: 'Equipo visitante' },
  ]

  return (
    <div className="facil">
      <div className="boleta">
        <div className="masthead">
          <div className="masthead-top">
            <div className="escudo">LCF</div>
            <div>
              <div className="eyebrow">Liga Cañadense</div>
              <div className="wordmark">Prode</div>
            </div>
          </div>
          <div className="cierre">
            <div className="txt">Cierra el <b>sábado a las 14:00</b></div>
            <div className="timer">{faltan}</div>
          </div>
        </div>

        <div className="progress-wrap">
          <div className="progress-top">
            <div className="step">
              {review ? <>Tu jugada · <b>{TOTAL_PARTIDOS}</b> partidos</> : <>Partido <b>{i + 1}</b> de {TOTAL_PARTIDOS}</>}
            </div>
            <button className="help-btn" onClick={() => setShowHelp(true)}>¿Cómo se juega?</button>
          </div>
          <div className="bar"><div className="bar-fill" style={{ width: `${(done / TOTAL_PARTIDOS) * 100}%` }} /></div>
        </div>

        {!review ? (
          <>
            <div className="play">
              <div className="zona-label">{p.zona} · Partido {i + 1}</div>
              <div className="matchup">
                <div className="mt">
                  <div className="crest">{p.local[1]}</div>
                  <div className="nm">{p.local[0]}</div>
                  <div className="role">Local</div>
                </div>
                <div className="mvs">vs</div>
                <div className="mt">
                  <div className="crest">{p.visita[1]}</div>
                  <div className="nm">{p.visita[0]}</div>
                  <div className="role">Visitante</div>
                </div>
              </div>
              <div className="question">¿Quién gana este partido?</div>
              <div className="choices">
                {choices.map((c) => (
                  <button
                    key={c.k}
                    className={`choice${pick === c.k ? ' sel' : ''}`}
                    onClick={() => choose(c.k)}
                  >
                    <span className="ic">{c.ic}</span>
                    <span className="lbl"><span className="big">{c.big}</span><span className="sub">{c.sub}</span></span>
                    <span className="check">✓</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="nudge">{pick ? '' : 'Tocá una opción para continuar'}</div>
            <div className="nav">
              <button className="back" disabled={i === 0} onClick={back}>← Atrás</button>
              <button className="next" disabled={!pick} onClick={next}>
                {i === TOTAL_PARTIDOS - 1 ? 'Revisar mi jugada →' : 'Siguiente →'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="review show">
              <h2>Revisá tu jugada</h2>
              <div className="lead">Mirá que esté todo bien. Podés cambiar lo que quieras.</div>
              <div>
                {PARTIDOS.map((mp, idx) => (
                  <div className="rev-item" key={mp.id}>
                    <span className="rn">{idx + 1}</span>
                    <span className="rmid">
                      <span className="rgame">{mp.local[0]} vs {mp.visita[0]}</span>
                      <span className="rpick">{state.picks[mp.id] ? pickText(idx, state.picks[mp.id]) : '—'}</span>
                    </span>
                    <button className="change" onClick={() => goTo(idx)}>Cambiar</button>
                  </div>
                ))}
              </div>
              <div className="reassure">
                <span className="ri">🔒</span>
                <span>Al confirmar, te vamos a pedir el pago. Si elegís transferencia, no se cobra comisión. <b>No vas a perder tu jugada.</b></span>
              </div>
            </div>

            <div className="nav">
              <button className="back" onClick={back}>← Seguir editando</button>
            </div>
            <div className="footer show">
              <div className="monto"><div className="l">Lo que sale</div><div className="v">${VALOR_JUGADA.toLocaleString('es-AR')}</div></div>
              <button className="confirm" onClick={onConfirm}>Confirmar y pagar</button>
            </div>
          </>
        )}
      </div>

      {showHelp && (
        <div className="overlay show" onClick={(e) => { if (e.target === e.currentTarget) setShowHelp(false) }}>
          <div className="modal">
            <div className="modal-head">
              <span className="mt">¿Cómo se juega?</span>
              <button className="close" aria-label="Cerrar" onClick={() => setShowHelp(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>Es muy fácil. Te vamos a mostrar <b>los 9 partidos de la fecha, uno por uno</b>.</p>
              <p>En cada uno, tocás quién pensás que va a ganar, o si va a salir empate:</p>
              <div className="ej">
                <div className="ej-game">Ejemplo · Carcarañá vs Cosmopolita</div>
                <div className="ej-choice">
                  <span className="ic">CAR</span>
                  <span className="t"><b>Gana Carcarañá</b><span>así se ve cuando elegís uno</span></span>
                </div>
              </div>
              <p>Cuando termines los 9, vas a poder <b>revisar todo y cambiar lo que quieras</b> antes de confirmar. Recién ahí se paga.</p>
              <button className="got" onClick={() => setShowHelp(false)}>¡Entendido, a jugar!</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
