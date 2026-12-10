import * as THREE from 'three'
import { gameActions } from '../../store/useGameStore'
import { isInteractKey } from '../keyboard'
import { GAME_PALETTE } from '../palette'
import { TopDownPlayer } from '../TopDownPlayer'
import { addBackdrop, addTerminalMarker, box, sphere } from '../PrimitiveFactory'
import { BaseScene } from './BaseScene'

interface SignalStation {
  group: THREE.Group
  slider: THREE.Mesh
  index: number
}

export class SyncGame extends BaseScene {
  private stations: SignalStation[] = []
  private activeIndex = 0
  private stability = 35
  private ended = false
  private tempoHudTimer = 0
  private player!: TopDownPlayer
  private terminalMarker!: THREE.Group

  private interactHandler = (event: KeyboardEvent) => {
    if (isInteractKey(event) && !event.repeat && this.player?.isNear({ x: 0, y: 3 }, 2)) gameActions.startStageDialogue(3)
  }

  private keyHandler = (event: KeyboardEvent) => {
    if (event.code !== 'Space' || event.repeat) return
    event.preventDefault()
    this.activateNextStation()
  }

  constructor() {
    super()
    this.create()
    this.finishCreate()
  }

  protected create() {
    addBackdrop(this.scene, GAME_PALETTE.wine)
    gameActions.setStability(this.stability)
    this.terminalMarker = addTerminalMarker(this.scene, 0, 3)

    for (let index = 0; index < 4; index += 1) {
      const group = new THREE.Group()
      const accent = index % 2 === 0 ? GAME_PALETTE.cyan : GAME_PALETTE.pink
      const base = box(0.9, 0.4, 0.42, GAME_PALETTE.teal, { metalness: 0.55 })
      base.position.set(0, -1.22, 0.3)
      const foot = box(0.52, 0.3, 0.48, accent, { emissive: accent, emissiveIntensity: 0.38, metalness: 0.4 })
      foot.position.set(0, -1.42, 0.35)
      const mast = box(0.42, 1.78, 0.34, GAME_PALETTE.sea, { metalness: 0.45 })
      mast.position.set(0, -0.12, 0.36)
      const stripe = box(0.12, 1.55, 0.04, accent, { emissive: accent, emissiveIntensity: 0.8 })
      stripe.position.set(0, -0.12, 0.56)
      const crown = box(0.78, 0.38, 0.48, GAME_PALETTE.deepTeal, { metalness: 0.45 })
      crown.position.set(0, 0.91, 0.38)
      const crownLight = sphere(0.2, accent, { emissive: accent, emissiveIntensity: 1.2 })
      crownLight.position.set(0, 0.96, 0.67)
      const meter = box(0.27, 2.2, 0.18, GAME_PALETTE.wine)
      meter.position.set(0.83, 0, 0.31)
      const target = box(0.4, 0.52, 0.2, GAME_PALETTE.sea, { emissive: GAME_PALETTE.deepTeal, emissiveIntensity: 0.9 })
      target.position.set(0.83, 0, 0.42)
      const slider = sphere(0.19, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 1.35 })
      slider.position.set(0.83, 0, 0.67)
      group.add(base, foot, mast, stripe, crown, crownLight, meter, target, slider)
      group.position.set((index - 1.5) * 2.1, 3.55, 0.15)
      group.scale.setScalar(0.4)
      this.stations.push({ group, slider, index })
      this.add(group)
    }

    this.player = new TopDownPlayer(this.scene, { x: -7.1, y: -0.2 }, (x, y) =>
      x > -5.7 && x < 5.7 && y > -2.8 && y < 2.1,
    )
    window.addEventListener('keydown', this.interactHandler)
    window.addEventListener('keydown', this.keyHandler)
  }

  update(delta: number) {
    const status = gameActions.getState().status
    this.player.update(delta, status === 'exploring')
    this.terminalMarker.visible = status === 'exploring'
    const ring = this.terminalMarker.getObjectByName('terminal-ring')
    if (ring) ring.rotation.z += delta * 0.8
    if (this.ended || status !== 'playing') return

    this.elapsed += delta
    const tempo = Math.min(2.5, 1 + this.elapsed * 0.055)
    this.tempoHudTimer += delta
    if (this.tempoHudTimer >= 0.5) {
      this.tempoHudTimer = 0
      const nextColumnBoost = this.activeIndex < this.stations.length ? Math.pow(1.12, this.activeIndex) : Math.pow(1.12, this.stations.length - 1)
      gameActions.setSyncTempo(Number((tempo * nextColumnBoost).toFixed(1)))
    }

    this.stations.forEach((station) => {
      const completed = station.index < this.activeIndex
      const active = station.index === this.activeIndex
      const parkedX = (station.index - 1.5) * 2.1
      const targetX = active ? 0 : parkedX
      const targetY = active ? Math.sin(this.elapsed * 1.35) * 0.08 : completed ? -3.45 : 3.55
      const targetScale = active ? 1.42 : 0.4
      station.group.position.x = THREE.MathUtils.damp(station.group.position.x, targetX, 4.5, delta)
      station.group.position.y = THREE.MathUtils.damp(station.group.position.y, targetY, 4.5, delta)
      station.group.scale.setScalar(THREE.MathUtils.damp(station.group.scale.x, targetScale, 4.5, delta))

      if (active) {
        const columnSpeed = 2.25 * Math.pow(1.12, station.index) * tempo
        const value = Math.sin(this.elapsed * columnSpeed + station.index * 1.7)
        station.slider.position.y = value * 0.76
        const sliderMaterial = station.slider.material as THREE.MeshStandardMaterial
        const inZone = Math.abs(value) <= 0.3
        sliderMaterial.color.set(inZone ? GAME_PALETTE.cyan : GAME_PALETTE.pink)
        sliderMaterial.emissive.set(inZone ? GAME_PALETTE.sea : GAME_PALETTE.berry)
      } else {
        station.slider.position.y = 0
      }
    })
  }

  private activateNextStation() {
    if (this.ended || gameActions.getState().status !== 'playing' || this.activeIndex >= this.stations.length) return
    const station = this.stations[this.activeIndex]
    const value = station.slider.position.y / 0.76
    if (Math.abs(value) <= 0.3) {
      const sliderMaterial = station.slider.material as THREE.MeshStandardMaterial
      sliderMaterial.color.set(GAME_PALETTE.cyan)
      sliderMaterial.emissive.set(GAME_PALETTE.sea)
      this.stability = Math.min(100, this.stability + 17)
      this.activeIndex += 1
      gameActions.setStability(this.stability)
      if (this.activeIndex === this.stations.length) {
        this.ended = true
        gameActions.setStability(100)
        gameActions.win(3)
      }
    } else {
      this.stability = Math.max(0, this.stability - 25)
      gameActions.setStability(this.stability)
      if (this.stability === 0) {
        this.ended = true
        gameActions.lose(3)
      }
    }
  }

  dispose() {
    window.removeEventListener('keydown', this.interactHandler)
    window.removeEventListener('keydown', this.keyHandler)
    this.player?.dispose()
    super.dispose()
  }
}
