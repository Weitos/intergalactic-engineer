import { GameCanvas } from './components/GameCanvas'
import { Certificate } from './components/ui/Certificate'
import { DialogueBox } from './components/ui/DialogueBox'
import { HUD } from './components/ui/HUD'
import { InsightModal } from './components/ui/InsightModal'
import { RetryModal } from './components/ui/RetryModal'
import { publicAsset } from './core/publicAsset'
import { dialogueByStage, stageInfo } from './data/scriptData'
import { gameActions, useGameStore } from './store/useGameStore'
import './App.css'

const dialogueCharacters: Record<number, { name: string; portrait?: string }> = {
  1: { name: 'ВЕКТОР', portrait: publicAsset('characters/vector.png') },
  2: { name: 'ЖУК «ЗУМ»', portrait: publicAsset('characters/zoom.png') },
  3: { name: 'АСТРА-РЕКС', portrait: publicAsset('characters/astra.png') },
}

function App() {
  const state = useGameStore((value) => value)
  const lines = dialogueByStage[state.stage]
  const currentLine = lines?.[state.dialogueIndex]
  const isPlaying = state.status === 'playing'
  const isExploring = state.status === 'exploring'

  return (
    <main className="game-shell">
      <GameCanvas stage={state.stage} attempt={state.attempt} />
      <div className="game-vignette" />
      <HUD state={state} />

      {isPlaying && <>
        <div className="stage-hint glass-panel">
          <span className="hint-icon">⌁</span>
          <div><strong>{state.stage === 1 ? 'Проложи оптоволокно' : state.stage === 2 ? 'Очисти поток пакетов' : 'Синхронизируй узлы'}</strong><small>{state.stage === 1 ? <>Прокладывай кабель W/A/S/D (RU: Ц/Ф/Ы/В). Макс стоит на месте.</> : state.stage === 2 ? 'ЛКМ по красным SPAM. Хорошие DATA не трогай — оба типа летят сами.' : <>Жми ПРОБЕЛ для фиксации активного столбика. Дождись зелёной зоны; порядок: 1 → 2 → 3 → 4.</>}</small></div>
        </div>
        {state.stage === 2 && <div className="score-hud glass-panel"><span><i className="score-good" />DATA <b>{state.goodPackets}/15</b></span><span><i className="score-bad" />SPAM <b>{state.badPackets}/3</b></span><span className="tempo-readout">СКОРОСТЬ <b>×{state.trafficSpeed.toFixed(1)}</b></span></div>}
        {state.stage === 3 && <div className="score-hud stability-hud glass-panel"><span>СТАБИЛЬНОСТЬ СЕТИ</span><strong>{state.stability}%</strong><div className="stability-track"><i style={{ width: `${state.stability}%` }} /></div><span className="tempo-readout">ТЕМП СИНХРОНИЗАЦИИ <b>×{state.syncTempo.toFixed(1)}</b></span></div>}
      </>}

      {isExploring && <div className="stage-hint glass-panel explore-hint">
        <span className="hint-icon">⌨</span>
        <div><strong>{state.stage === 0 ? 'Поймай сигнал' : `Сектор ${state.stage}: найди терминал`}</strong><small>{state.stage === 0 ? 'Ходьба: физические W/A/S/D (RU: Ц/Ф/Ы/В). Нажми E у маяка.' : state.stage === 2 ? 'Входной маяк слева от дорожек. Иди к нему на W/A/S/D и нажми E.' : 'Ходьба: W/A/S/D (RU: Ц/Ф/Ы/В). Макс ходит по периметру и не заходит на поле задания. У маяка нажми E.'}</small></div>
      </div>}

      {state.status === 'dialogue' && currentLine && <DialogueBox key={`${state.stage}-${state.dialogueIndex}`} line={currentLine} alienPortrait={dialogueCharacters[state.stage]?.portrait} alienName={dialogueCharacters[state.stage]?.name} isLast={state.dialogueIndex === lines.length - 1} onNext={() => gameActions.nextDialogue(lines.length)} />}
      {state.status === 'insight' && <InsightModal stage={state.stage} onContinue={gameActions.continueAfterInsight} onRestart={gameActions.retry} />}
      {state.status === 'retry' && <RetryModal stage={state.stage} onRetry={gameActions.retry} />}
      {state.status === 'finale' && <Certificate playerName={state.playerName} onNameChange={gameActions.setPlayerName} onRestart={gameActions.restart} />}

      <footer className="bottom-meta"><span>СИГНАЛ СТАБИЛЕН</span><i /><span>ЗЕМЛЯ ↔ СЕКТОР АСТРА</span><span className="footer-stage">{stageInfo[state.stage].subtitle.toUpperCase()}</span></footer>
    </main>
  )
}

export default App
