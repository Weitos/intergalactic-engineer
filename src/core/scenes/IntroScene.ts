import * as THREE from 'three'
import { gameActions } from '../../store/useGameStore'
import { isInteractKey } from '../keyboard'
import { TopDownPlayer } from '../TopDownPlayer'
import { GAME_PALETTE } from '../palette'
import { addBackdrop, addTerminalMarker, box, cylinder, sphere } from '../PrimitiveFactory'
import { BaseScene } from './BaseScene'

export class IntroScene extends BaseScene {
  private beacon!: THREE.Mesh
  private player!: TopDownPlayer
  private terminalMarker!: THREE.Group
  private signalHandler = (event: KeyboardEvent) => {
    if (isInteractKey(event) && !event.repeat) gameActions.catchSignal()
  }

  constructor() {
    super()
    this.create()
    this.finishCreate()
  }

  protected create() {
    addBackdrop(this.scene, GAME_PALETTE.wine)
    const wall = box(13, 0.18, 0.18, GAME_PALETTE.teal)
    wall.position.set(0, 3.78, -0.25)
    const wallTrim = box(13, 0.08, 0.25, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 0.55 })
    wallTrim.position.set(0, 3.63, -0.04)
    this.add(wall)
    this.add(wallTrim)

    // Chunky server rack with amber and turquoise status lights.
    const rack = box(1.72, 3.2, 0.82, GAME_PALETTE.deepTeal, { metalness: 0.55, roughness: 0.7 })
    rack.position.set(-6.45, 1.53, 0.12)
    this.add(rack)
    for (let row = 0; row < 4; row += 1) {
      const shelf = box(1.34, 0.46, 0.2, row % 2 ? GAME_PALETTE.wine : GAME_PALETTE.teal, { metalness: 0.6 })
      shelf.position.set(-6.45, 2.55 - row * 0.76, 0.59)
      this.add(shelf)
      for (let lightIndex = 0; lightIndex < 3; lightIndex += 1) {
        const turquoise = lightIndex === 1
        const statusColor = turquoise ? GAME_PALETTE.cyan : GAME_PALETTE.pink
        const statusLight = sphere(0.055, statusColor, { emissive: turquoise ? GAME_PALETTE.sea : GAME_PALETTE.berry, emissiveIntensity: 1.1 })
        statusLight.position.set(-6.88 + lightIndex * 0.21, 2.55 - row * 0.76, 0.73)
        this.add(statusLight)
      }
    }

    const desk = box(5.6, 0.38, 0.9, GAME_PALETTE.plum)
    desk.position.set(0.2, -1.6, 0.3)
    this.add(desk)
    const legA = box(0.25, 1.65, 0.5, GAME_PALETTE.deepTeal)
    legA.position.set(-2.2, -2.6, 0.1)
    const legB = box(0.25, 1.65, 0.5, GAME_PALETTE.deepTeal)
    legB.position.set(2.6, -2.6, 0.1)
    this.add(legA)
    this.add(legB)
    const scanner = box(1.45, 0.3, 0.48, GAME_PALETTE.sea, { metalness: 0.65 })
    scanner.position.set(0.35, -1.22, 0.62)
    this.add(scanner)
    this.beacon = sphere(0.17, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 2 })
    this.beacon.position.set(0.83, -1.08, 0.75)
    this.add(this.beacon)
    this.terminalMarker = addTerminalMarker(this.scene, 0.83, -2.5)
    const antennaBase = cylinder(0.2, 0.25, 0.3, GAME_PALETTE.teal, { metalness: 0.7 })
    antennaBase.position.set(2.45, -1.04, 0.65)
    const antenna = cylinder(0.04, 0.07, 1.05, GAME_PALETTE.cyan, { metalness: 0.8 })
    antenna.position.set(2.45, -0.42, 0.7)
    const antennaTip = sphere(0.12, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 1.8 })
    antennaTip.position.set(2.45, 0.13, 0.75)
    this.add(antennaBase)
    this.add(antenna)
    this.add(antennaTip)

    const windowFrame = box(3.25, 2.5, 0.12, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 0.35 })
    windowFrame.position.set(4.55, 1.9, -0.23)
    const windowPane = box(2.92, 2.17, 0.08, GAME_PALETTE.deepTeal, { emissive: GAME_PALETTE.wine, emissiveIntensity: 0.8 })
    windowPane.position.set(4.55, 1.9, -0.1)
    this.add(windowFrame)
    this.add(windowPane)
    for (let index = 0; index < 12; index += 1) {
      const starColor = index % 2 ? GAME_PALETTE.cyan : GAME_PALETTE.pink
      const star = sphere(0.035 + (index % 3) * 0.015, starColor, { emissive: GAME_PALETTE.sea, emissiveIntensity: 1.1 })
      star.position.set(3.2 + (index % 4) * 0.75, 1.15 + Math.floor(index / 4) * 0.52, 0.1)
      this.add(star)
    }

    const crateA = box(1.05, 0.92, 0.55, GAME_PALETTE.berry, { roughness: 0.9 })
    crateA.position.set(6.6, -2.55, 0.05)
    const crateB = box(0.78, 0.72, 0.53, GAME_PALETTE.plum, { roughness: 0.9 })
    crateB.position.set(7.42, -1.92, 0.12)
    const crateStripe = box(0.16, 0.95, 0.58, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 0.35 })
    crateStripe.position.set(6.6, -2.55, 0.34)
    this.add(crateA)
    this.add(crateB)
    this.add(crateStripe)

    const chairBase = cylinder(0.48, 0.52, 0.18, GAME_PALETTE.deepTeal, { metalness: 0.75 })
    chairBase.position.set(-3.55, -2.2, 0.18)
    const chairSeat = box(0.9, 0.72, 0.23, GAME_PALETTE.berry, { emissive: GAME_PALETTE.wine, emissiveIntensity: 0.25 })
    chairSeat.position.set(-3.55, -1.86, 0.32)
    const chairBack = box(0.88, 0.2, 0.85, GAME_PALETTE.pink, { metalness: 0.2 })
    chairBack.position.set(-3.55, -1.48, 0.52)
    const chairArmLeft = box(0.13, 0.6, 0.3, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 0.3 })
    chairArmLeft.position.set(-4.02, -1.79, 0.42)
    const chairArmRight = chairArmLeft.clone()
    chairArmRight.position.x = -3.08
    this.add(chairBase)
    this.add(chairSeat)
    this.add(chairBack)
    this.add(chairArmLeft)
    this.add(chairArmRight)

    this.player = new TopDownPlayer(this.scene, { x: -4.8, y: -3.25 }, (x, y) => {
      const furniture = [
        [0.2, -1.6, 5.6, 0.5], [-6.45, 1.53, 1.72, 3.2], [6.6, -2.55, 1.05, 0.92], [7.42, -1.92, 0.78, 0.72],
        [-3.55, -1.63, 1.05, 0.95],
      ]
      return furniture.some(([cx, cy, width, height]) => Math.abs(x - cx) < width / 2 + 0.28 && Math.abs(y - cy) < height / 2 + 0.28)
    })
    window.addEventListener('keydown', this.signalHandler)
  }

  update(delta: number) {
    this.elapsed += delta
    this.beacon.scale.setScalar(1 + Math.sin(this.elapsed * 5) * 0.24)
    const status = gameActions.getState().status
    this.player.update(delta, status === 'exploring')
    this.terminalMarker.visible = status === 'exploring'
    const ring = this.terminalMarker.getObjectByName('terminal-ring')
    if (ring) ring.rotation.z += delta * 0.8
  }

  dispose() {
    window.removeEventListener('keydown', this.signalHandler)
    this.player?.dispose()
    super.dispose()
  }
}
