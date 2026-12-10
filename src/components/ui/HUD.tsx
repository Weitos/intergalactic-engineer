import { stageInfo } from '../../data/scriptData'
import type { GameState } from '../../store/useGameStore'

export function HUD({ state }: { state: GameState }) {
  const info = stageInfo[state.stage]
  return (
    <header className="topbar glass-panel">
      <div className="brand-lockup">
        <div className="brand-mark"><span>✦</span></div>
        <div><strong>МЕЖПЛАНЕТНЫЙ ИНЖЕНЕР</strong><small>ЦЕНТР УПРАВЛЕНИЯ 5G</small></div>
      </div>
      <div className="mission-label"><small>{info.subtitle}</small><strong>{info.title}</strong></div>
      <div className="mission-progress" aria-label={`Этап ${Math.min(state.stage, 3)} из 3`}>
        {[1, 2, 3].map((step) => <i key={step} className={state.stage >= step ? 'complete' : ''} />)}
      </div>
    </header>
  )
}
