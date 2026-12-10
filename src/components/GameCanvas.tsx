import { useEffect, useRef } from 'react'
import { SceneManager } from '../core/SceneManager'
import { FiberGame } from '../core/scenes/FiberGame'
import { IntroScene } from '../core/scenes/IntroScene'
import { SyncGame } from '../core/scenes/SyncGame'
import { TrafficGame } from '../core/scenes/TrafficGame'

interface GameCanvasProps {
  stage: number
  attempt: number
}

export function GameCanvas({ stage, attempt }: GameCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const managerRef = useRef<SceneManager | null>(null)

  useEffect(() => {
    if (!hostRef.current) return
    const manager = new SceneManager(hostRef.current)
    managerRef.current = manager
    return () => {
      manager.dispose()
      managerRef.current = null
    }
  }, [])

  useEffect(() => {
    const scene = stage === 1 ? new FiberGame() : stage === 2 ? new TrafficGame() : stage === 3 ? new SyncGame() : new IntroScene()
    managerRef.current?.setScene(scene)
    return () => scene.dispose()
  }, [stage, attempt])

  return <div className="game-canvas-host" ref={hostRef} />
}
