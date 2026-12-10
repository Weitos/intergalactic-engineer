import { useEffect, useState } from 'react'
import type { DialogueLine } from '../../data/scriptData'
import { PixelPortrait } from './PixelPortrait'

interface DialogueBoxProps {
  line: DialogueLine
  alienPortrait?: string
  alienName?: string
  onNext: () => void
  isLast: boolean
}

export function DialogueBox({ line, alienPortrait, alienName = 'СИГНАЛ', onNext, isLast }: DialogueBoxProps) {
  const alienSpeaking = line.speaker !== 'Макс'
  const [visibleCharacters, setVisibleCharacters] = useState(0)
  const isTyping = visibleCharacters < line.text.length

  useEffect(() => {
    let timer = 0
    timer = window.setInterval(() => {
      setVisibleCharacters((current) => {
        const next = Math.min(line.text.length, current + 2)
        if (next >= line.text.length) window.clearInterval(timer)
        return next
      })
    }, 28)
    return () => window.clearInterval(timer)
  }, [line.text])

  const advance = () => {
    if (isTyping) setVisibleCharacters(line.text.length)
    else onNext()
  }
  const displayedText = line.text.slice(0, visibleCharacters)

  return (
    <section className="dialogue-pair" aria-live="polite">
      <article key={`alien-${line.text}`} className={`dialogue-window alien-window ${alienSpeaking ? 'speaking' : ''}`} onClick={() => alienSpeaking && isTyping && setVisibleCharacters(line.text.length)}>
        <header className="dialogue-window-header">
          <span className="window-lamp" />
          <strong>{alienName}</strong>
          <small>{alienSpeaking ? 'ГОВОРИТ' : 'СЛУШАЕТ'}</small>
        </header>
        <div className="portrait portrait-alien">
          {alienPortrait ? <img src={alienPortrait} alt={`Портрет: ${alienName}`} /> : <div className="signal-portrait" aria-label="Неизвестный инопланетный сигнал">✦</div>}
        </div>
        <p className="dialogue-window-text">{alienSpeaking ? <>{displayedText}{isTyping && <i className="typing-caret" />}</> : 'Ожидает реплику…'}</p>
      </article>
      <article key={`max-${line.text}`} className={`dialogue-window max-window ${!alienSpeaking ? 'speaking' : ''}`} onClick={() => !alienSpeaking && isTyping && setVisibleCharacters(line.text.length)}>
        <header className="dialogue-window-header">
          <span className="window-lamp" />
          <strong>МАКС</strong>
          <small>{alienSpeaking ? 'СЛУШАЕТ' : 'ГОВОРИТ'}</small>
        </header>
        <div className="portrait portrait-max"><PixelPortrait /></div>
        <p className="dialogue-window-text">{alienSpeaking ? 'Слушает собеседника…' : <>{displayedText}{isTyping && <i className="typing-caret" />}</>}</p>
      </article>
      <footer className="dialogue-controls">
        <span>{line.speaker} {alienSpeaking ? 'передаёт сообщение' : 'говорит'}</span>
        <button className="primary-button dialogue-next" onClick={advance}>
          {isTyping ? 'Показать' : isLast ? 'К делу' : 'Далее'} <span aria-hidden="true">{isTyping ? '»' : '→'}</span>
        </button>
      </footer>
    </section>
  )
}
