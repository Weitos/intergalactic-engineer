import { insights, victoryLines } from '../../data/scriptData'
import { publicAsset } from '../../core/publicAsset'

const portraits: Record<number, string> = {
  1: publicAsset('characters/vector.png'),
  2: publicAsset('characters/zoom.png'),
  3: publicAsset('characters/astra.png'),
}
const speakers: Record<number, string> = { 1: 'Вектор', 2: 'Жук «Зум»', 3: 'Астра-Рекс' }

export function InsightModal({ stage, onContinue, onRestart }: { stage: number; onContinue: () => void; onRestart: () => void }) {
  const insight = insights[stage]
  return (
    <div className="modal-scrim">
      <section className="result-card glass-panel success-card">
        <div className="result-heading"><span className="result-icon">✓</span><div><small>ЗАДАНИЕ ВЫПОЛНЕНО</small><h2>Отличная работа!</h2></div></div>
        <div className="result-speaker"><img src={portraits[stage]} alt={`Портрет: ${speakers[stage]}`} /><p><strong>{speakers[stage]}</strong><br />«{victoryLines[stage]}»</p></div>
        <div className="insight-box"><span>ТЕЛЕКОМ-ИНСАЙТ</span><h3>{insight.title}</h3><p>{insight.text}</p></div>
        <div className="result-actions">
          <button className="primary-button" onClick={onContinue}>Продолжить миссию <span>→</span></button>
          <button className="secondary-button" onClick={onRestart}>Пройти заново <span>↻</span></button>
        </div>
      </section>
    </div>
  )
}
