import { useSyncExternalStore } from 'react'
import type { DialogueLine } from '../data/scriptData'

export type GameStatus = 'exploring' | 'dialogue' | 'playing' | 'insight' | 'retry' | 'finale'

export interface GameState {
  stage: 0 | 1 | 2 | 3 | 4
  status: GameStatus
  dialogueIndex: number
  attempt: number
  goodPackets: number
  badPackets: number
  stability: number
  trafficSpeed: number
  syncTempo: number
  playerName: string
}

const initialState: GameState = {
  stage: 0,
  status: 'exploring',
  dialogueIndex: 0,
  attempt: 0,
  goodPackets: 0,
  badPackets: 0,
  stability: 0,
  trafficSpeed: 1,
  syncTempo: 1,
  playerName: 'Макс',
}

let state = initialState
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())
const setState = (update: Partial<GameState> | ((current: GameState) => Partial<GameState>)) => {
  state = { ...state, ...(typeof update === 'function' ? update(state) : update) }
  emit()
}

export const gameActions = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  nextDialogue: (lineCount: number) => {
    if (state.dialogueIndex + 1 < lineCount) {
      setState({ dialogueIndex: state.dialogueIndex + 1 })
    } else if (state.stage === 0) {
      setState({ stage: 1, status: 'exploring', dialogueIndex: 0 })
    } else {
      setState({ status: 'playing' })
    }
  },
  startStageDialogue: (stage: number) => {
    if (state.stage === stage && state.status === 'exploring') setState({ status: 'dialogue', dialogueIndex: 0 })
  },
  catchSignal: () => {
    if (state.stage === 0 && state.status === 'exploring') setState({ status: 'dialogue', dialogueIndex: 0 })
  },
  win: (stage: number) => {
    if (state.stage === stage && state.status === 'playing') setState({ status: 'insight' })
  },
  lose: (stage: number) => {
    if (state.stage === stage && state.status === 'playing') setState({ status: 'retry' })
  },
  continueAfterInsight: () => {
    if (state.stage < 3) setState({ stage: (state.stage + 1) as GameState['stage'], status: 'exploring', dialogueIndex: 0, attempt: 0 })
    else setState({ stage: 4, status: 'finale' })
  },
  retry: () => setState({ status: 'playing', attempt: state.attempt + 1, goodPackets: 0, badPackets: 0, stability: 0, trafficSpeed: 1, syncTempo: 1 }),
  setGoodPackets: (goodPackets: number) => setState({ goodPackets }),
  setBadPackets: (badPackets: number) => setState({ badPackets }),
  setStability: (stability: number) => setState({ stability: Math.max(0, Math.min(100, stability)) }),
  setTrafficSpeed: (trafficSpeed: number) => setState({ trafficSpeed }),
  setSyncTempo: (syncTempo: number) => setState({ syncTempo }),
  setPlayerName: (playerName: string) => setState({ playerName }),
  restart: () => {
    state = initialState
    emit()
  },
}

export function useGameStore<T>(selector: (value: GameState) => T): T {
  return useSyncExternalStore(gameActions.subscribe, () => selector(state), () => selector(state))
}

export type { DialogueLine }
