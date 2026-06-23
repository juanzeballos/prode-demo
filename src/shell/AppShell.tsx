import { useState } from 'react'
import './AppShell.css'
import { useDemoState } from '../state/useDemoState'
import { TarjetaScreen } from '../screens/TarjetaScreen'
import { PagoScreen } from '../screens/PagoScreen'
import { MisJugadasScreen } from '../screens/MisJugadasScreen'
import { AdminPanelScreen } from '../screens/AdminPanelScreen'

type UserView = 'tarjeta' | 'pago' | 'misJugadas'

export function AppShell() {
  const { state, dispatch } = useDemoState()
  const [mode, setMode] = useState<'user' | 'admin'>('user')
  const [view, setView] = useState<UserView>('tarjeta')

  return (
    <>
      <div className="modebar">
        <div className="modebar-inner">
          <button
            className={`mode-toggle${mode === 'admin' ? ' on' : ''}`}
            onClick={() => setMode(mode === 'admin' ? 'user' : 'admin')}
          >
            {mode === 'admin' ? '← Modo usuario' : 'Modo admin'}
          </button>
        </div>
      </div>

      <div className={`shell${mode === 'admin' ? ' admin' : ''}`}>
        <div className="shell-inner">
          {mode === 'admin' ? (
            <AdminPanelScreen state={state} dispatch={dispatch} />
          ) : view === 'tarjeta' ? (
            <TarjetaScreen
              state={state}
              dispatch={dispatch}
              onConfirm={() => { dispatch({ type: 'CONFIRM' }); setView('pago') }}
            />
          ) : view === 'pago' ? (
            <PagoScreen state={state} dispatch={dispatch} onVerificado={() => setView('misJugadas')} />
          ) : (
            <MisJugadasScreen />
          )}
        </div>
      </div>

      {mode === 'user' && view !== 'pago' && (
        <div className="tabbar">
          <div className="tabbar-inner">
            <button className={view === 'tarjeta' ? 'active' : ''} onClick={() => setView('tarjeta')}>Jugar</button>
            <button className={view === 'misJugadas' ? 'active' : ''} onClick={() => setView('misJugadas')}>Mis jugadas</button>
          </div>
        </div>
      )}
    </>
  )
}
