import * as THREE from 'three'
import { gameActions } from '../../store/useGameStore'
import { isInteractKey } from '../keyboard'
import { GAME_PALETTE } from '../palette'
import { TopDownPlayer } from '../TopDownPlayer'
import { addBackdrop, addTerminalMarker, box, material, sphere } from '../PrimitiveFactory'
import { BaseScene } from './BaseScene'

const PACKET_COLORS = {
  bad: { color: '#FF554F', emissive: '#B02028' },
  normal: { color: '#FFC14B', emissive: '#A85615' },
  third: { color: '#48C9FF', emissive: '#087DBA' },
} as const

interface Packet {
  mesh: THREE.Mesh
  kind: 'good' | 'bad'
  baseSpeed: number
  speed: number
}

export class TrafficGame extends BaseScene {
  private packets: Packet[] = []
  private spawnTimer = 0
  private spawnCount = 0
  private speedHudTimer = 0
  private goods = 0
  private badHits = 0
  private ended = false
  private player!: TopDownPlayer
  private terminalMarker!: THREE.Group
  private interactHandler = (event: KeyboardEvent) => {
    if (isInteractKey(event) && !event.repeat && this.player?.isNear({ x: -7.3, y: 0.55 }, 1.9)) gameActions.startStageDialogue(2)
  }

  constructor() {
    super()
    this.create()
    this.finishCreate()
  }

  protected create() {
    addBackdrop(this.scene, GAME_PALETTE.wine)
    for (let lane = 0; lane < 3; lane += 1) {
      const y = (1 - lane) * 1.55
      const guide = box(10.8, 0.035, 0.04, GAME_PALETTE.sea, { emissive: GAME_PALETTE.deepTeal, emissiveIntensity: 0.6 })
      guide.position.set(0, y - 0.57, -0.05)
      this.add(guide)
    }
    const receiver = box(0.6, 5, 0.32, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 0.65 })
    receiver.position.set(5.65, 0, 0.2)
    this.add(receiver)
    const core = sphere(0.38, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 1.7 })
    core.position.set(5.62, 0, 0.48)
    this.add(core)
    // Keep the start terminal visible beside the left entrance, outside the packet lanes and HUD.
    this.terminalMarker = addTerminalMarker(this.scene, -7.3, 0.55)
    for (let i = 0; i < 3; i += 1) {
      const label = box(0.16, 0.16, 0.1, i === 1 ? GAME_PALETTE.pink : GAME_PALETTE.cyan)
      label.position.set(5.12, 1.8 - i * 1.55, 0.2)
      this.add(label)
    }
    this.player = new TopDownPlayer(this.scene, { x: -7.5, y: -0.85 }, (x, y) =>
      x > -6.3 && x < 6.25 && y > -2.15 && y < 2.15,
    )
    window.addEventListener('keydown', this.interactHandler)
  }

  update(delta: number) {
    const status = gameActions.getState().status
    this.player.update(delta, status === 'exploring')
    this.terminalMarker.visible = status === 'exploring'
    const ring = this.terminalMarker.getObjectByName('terminal-ring')
    if (ring) ring.rotation.z += delta * 0.8
    if (this.ended || status !== 'playing') return
    this.elapsed += delta
    const speedFactor = Math.min(2.8, 1 + this.elapsed * 0.065)
    this.speedHudTimer += delta
    if (this.speedHudTimer >= 0.5) {
      this.speedHudTimer = 0
      gameActions.setTrafficSpeed(Number((speedFactor * 1.4).toFixed(1)))
    }
    this.spawnTimer += delta
    if (this.spawnTimer >= 1.05) {
      this.spawnTimer = 0
      this.spawnPacket()
    }
    for (const packet of [...this.packets]) {
      packet.speed = Math.min(packet.baseSpeed * speedFactor, packet.baseSpeed * 3.3)
      packet.mesh.position.x += packet.speed * delta
      if (packet.mesh.position.x >= 5.2) {
        if (packet.kind === 'good') {
          this.goods += 1
          gameActions.setGoodPackets(this.goods)
          if (this.goods >= 15) {
            this.ended = true
            gameActions.win(2)
            return
          }
        } else {
          this.badHits += 1
          gameActions.setBadPackets(this.badHits)
          if (this.badHits >= 3) {
            this.ended = true
            gameActions.lose(2)
            return
          }
        }
        this.removePacket(packet)
      }
    }
  }

  private spawnPacket() {
    this.spawnCount += 1
    const bad = this.spawnCount % 4 === 0 || this.spawnCount % 7 === 0
    const packetColor = this.spawnCount % 2 ? PACKET_COLORS.normal : PACKET_COLORS.third
    const lane = (this.spawnCount * 7 + Math.floor(this.spawnCount / 3)) % 3
    const y = (1 - lane) * 1.55
    const mesh = bad
      ? new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), material(PACKET_COLORS.bad.color, { emissive: PACKET_COLORS.bad.emissive, emissiveIntensity: 0.8, flatShading: true }))
      : box(0.5, 0.5, 0.38, packetColor.color, { emissive: packetColor.emissive, emissiveIntensity: 0.65 })
    mesh.position.set(-5.8, y, 0.28)
    mesh.userData.kind = bad ? 'bad' : 'good'
    this.add(mesh, true)
    const baseSpeed = (bad ? 1.25 : 1.3) * 1.4
    this.packets.push({ mesh, kind: bad ? 'bad' : 'good', baseSpeed, speed: baseSpeed })
  }

  protected handleHit(object: THREE.Object3D) {
    const packet = this.packets.find((item) => item.mesh === object)
    if (!packet || this.ended || gameActions.getState().status !== 'playing') return
    if (packet.kind === 'bad') this.removePacket(packet)
  }

  private removePacket(packet: Packet) {
    this.scene.remove(packet.mesh)
    packet.mesh.traverse((object) => {
      const mesh = object as THREE.Mesh
      mesh.geometry?.dispose()
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
      materials.forEach((item) => item.dispose())
    })
    this.packets = this.packets.filter((item) => item !== packet)
    this.interactables = this.interactables.filter((item) => item !== packet.mesh)
  }

  dispose() {
    window.removeEventListener('keydown', this.interactHandler)
    this.player?.dispose()
    super.dispose()
  }
}
