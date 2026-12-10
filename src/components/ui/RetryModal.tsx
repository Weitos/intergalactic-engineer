import { retryTips } from '../../data/scriptData'

export function RetryModal({ stage, onRetry }: { stage: number; onRetry: () => void }) {
  const titles: Record<number, string> = { 1: 'Сигнал погас', 2: 'Канал перегружен', 3: 'Синхронизация сбилась' }
  return (
    <div className="modal-scrim">
      <section className="result-card glass-panel retry-card">
        <div className="result-heading"><span className="result-icon warning-icon">!</span><div><small>СБОЙ СИСТЕМЫ</small><h2>{titles[stage]}</h2></div></div>
        <p className="retry-lead">Ничего страшного — инженер учится на каждом запуске.</p>
        <div className="insight-box tip-box"><span>СОВЕТ ИНЖЕНЕРА</span><p>{retryTips[stage]}</p></div>
        <button className="primary-button full-button" onClick={onRetry}>Попробовать ещё раз <span>↻</span></button>
      </section>
    </div>
  )
}
