import { useState } from 'react'

export function Certificate({ playerName, onNameChange, onRestart }: { playerName: string; onNameChange: (name: string) => void; onRestart: () => void }) {
  const [admissionOpen, setAdmissionOpen] = useState(false)
  return (
    <div className="finale-layout">
      <section className="certificate-card glass-panel">
        <div className="certificate-emblem">✦</div>
        <div className="certificate-kicker">МЕЖПЛАНЕТНАЯ АКАДЕМИЯ СВЯЗИ</div>
        <h1>СЕРТИФИКАТ</h1>
        <p className="certificate-subtitle">ПРОХОЖДЕНИЯ ПУТИ ТЕЛЕКОМ-ИНЖЕНЕРА</p>
        <div className="certificate-rule"><span /></div>
        <p className="issued-label">Настоящим подтверждается, что</p>
        <input className="name-input" aria-label="Имя в сертификате" value={playerName} maxLength={32} onChange={(event) => onNameChange(event.target.value)} />
        <p className="certificate-direction"><strong>Направление:</strong><br />Инженер телекоммуникационных систем и сетей связи<br />(5G / ВОЛС / сетевые технологии)</p>
        <p className="certificate-copy">Ты прошёл все испытания: проложил оптоволокно, отфильтровал трафик и запустил сеть!</p>
        <div className="certificate-footer"><span>ИНЖЕНЕРНАЯ СЛУЖБА<br />АСТРА-РЕКС</span><span className="signature">Astra-Rex</span><span>СВЯЗЬ БУДУЩЕГО<br />№ 5G-2049</span></div>
      </section>
      <aside className="career-card glass-panel">
        <div className="career-topline"><span className="eyebrow">ТВОЁ БУДУЩЕЕ</span><span className="career-spark">✳</span></div>
        <h2>Связь — это<br /><em>суперсила.</em></h2>
        <p><strong>Кто такой телеком-инженер?</strong> Специалист, который строит, настраивает и защищает быстрый интернет, мобильную связь 5G, оптоволоконные линии и умные сети.</p>
        <div className="career-paths"><span>Сети связи</span><span>ВОЛС</span><span>Радиосвязь</span><span>5G</span></div>
        <button className="secondary-button full-button" onClick={() => setAdmissionOpen(true)}>Узнать о поступлении <span>↗</span></button>
        <button className="primary-button full-button replay-button" onClick={onRestart}>К началу истории <span>↻</span></button>
      </aside>
      {admissionOpen && <div className="modal-scrim" role="presentation" onClick={() => setAdmissionOpen(false)}><section className="result-card glass-panel" role="dialog" aria-modal="true" aria-labelledby="admission-title" onClick={(event) => event.stopPropagation()}><button className="close-button" onClick={() => setAdmissionOpen(false)} aria-label="Закрыть">×</button><span className="eyebrow">СЛЕДУЮЩИЙ ШАГ</span><h2 id="admission-title">Профессия начинается с интереса</h2><p className="retry-lead">Ищи программы по направлениям «Инфокоммуникационные технологии и системы связи», «Сетевое и системное администрирование» и «Радиотехника» в колледжах и вузах своего региона.</p><div className="insight-box"><span>ЧТО ИЗУЧАЮТ</span><p>Компьютерные сети · оптоволоконные линии · радиотехнику · кибербезопасность · оборудование 5G</p></div><button className="primary-button full-button" onClick={() => setAdmissionOpen(false)}>Понятно</button></section></div>}
    </div>
  )
}
