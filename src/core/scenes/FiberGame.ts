import * as THREE from 'three'
import { gameActions } from '../../store/useGameStore'
import { isInteractKey } from '../keyboard'
import { GAME_PALETTE } from '../palette'
import { TopDownPlayer } from '../TopDownPlayer'
import { addBackdrop, addTerminalMarker, box, cylinder, material } from '../PrimitiveFactory'
import { BaseScene } from './BaseScene'

const size = 0.79
const start = { x: 0, y: 4 }
const finish = { x: 9, y: 4 }

function generateObstacles() {
  const route: Array<{ x: number; y: number }> = [{ ...start }]
  let x = start.x
  let y = start.y
  const waypoints: number[] = []

  // Carve a randomized, winding route first so every generated field is solvable.
  while (waypoints.length < 4 || Math.abs(waypoints[waypoints.length - 1] - finish.y) + waypoints.reduce((sum, row, index) => sum + Math.abs(row - (index === 0 ? start.y : waypoints[index - 1])), 0) < 7) {
    waypoints.length = 0
    for (let index = 0; index < 4; index += 1) {
      let row = 1 + Math.floor(Math.random() * 8)
      while (row === (index === 0 ? start.y : waypoints[index - 1])) row = 1 + Math.floor(Math.random() * 8)
      waypoints.push(row)
    }
  }

  for (let index = 0; index < waypoints.length; index += 1) {
    const column = (index + 1) * 2
    while (x < column) {
      x += 1
      route.push({ x, y })
    }
    const targetY = waypoints[index]
    while (y !== targetY) {
      y += Math.sign(targetY - y)
      route.push({ x, y })
    }
  }
  while (x < finish.x) {
    x += 1
    route.push({ x, y })
  }
  while (y !== finish.y) {
    y += Math.sign(finish.y - y)
    route.push({ x, y })
  }

  const routeCells = new Set(route.map((cell) => `${cell.x},${cell.y}`))
  const candidates: string[] = []
  for (let col = 0; col < 10; col += 1) {
    for (let row = 0; row < 10; row += 1) {
      const key = `${col},${row}`
      if (!routeCells.has(key) && key !== `${start.x},${start.y}` && key !== `${finish.x},${finish.y}`) candidates.push(key)
    }
  }
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]]
  }
  const obstacleCount = 21 + Math.floor(Math.random() * 6)
  return new Set(candidates.slice(0, obstacleCount))
}

export class FiberGame extends BaseScene {
  private obstacles = generateObstacles()
  private path: Array<{ x: number; y: number }> = [start]
  private pathLine: THREE.Group | null = null
  private ended = false
  private player!: TopDownPlayer
  private terminalMarker!: THREE.Group
  private interactHandler = (event: KeyboardEvent) => {
    const terminal = { x: -5.55, y: 0.35 }
    if (isInteractKey(event) && !event.repeat && this.player?.isNear(terminal, 1.8)) gameActions.startStageDialogue(1)
  }
  private keyHandler = (event: KeyboardEvent) => {
    const delta: Record<string, [number, number]> = { KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0] }
    const move = delta[event.code]
    if (move) {
      event.preventDefault()
      const current = this.path[this.path.length - 1]
      this.visit(current.x + move[0], current.y + move[1])
    }
  }

  constructor() {
    super()
    this.create()
    this.finishCreate()
  }

  protected create() {
    addBackdrop(this.scene)
    const board = new THREE.Group()
    for (let x = 0; x < 10; x += 1) {
      for (let y = 0; y < 10; y += 1) {
        const key = `${x},${y}`
        const isStart = x === start.x && y === start.y
        const isFinish = x === finish.x && y === finish.y
        const tile = box(size * 0.91, size * 0.91, 0.12, this.obstacles.has(key) ? GAME_PALETTE.pink : isStart ? GAME_PALETTE.sea : isFinish ? GAME_PALETTE.cyan : GAME_PALETTE.deepTeal, {
          emissive: this.obstacles.has(key) ? GAME_PALETTE.berry : isStart ? GAME_PALETTE.wine : isFinish ? GAME_PALETTE.teal : GAME_PALETTE.wine,
          emissiveIntensity: 0.42,
        })
        tile.position.set((x - 4.5) * size, (y - 4.5) * size, 0)
        tile.userData.cell = { x, y }
        board.add(tile)
        this.interactables.push(tile)
        if (this.obstacles.has(key)) {
          const shard = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.38, 4), material(GAME_PALETTE.plum, { roughness: 0.8 }))
          shard.position.set((x - 4.5) * size, (y - 4.5) * size, 0.23)
          shard.rotation.z = Math.PI / 4
          this.add(shard)
        }
      }
    }
    this.add(board)
    const startNode = cylinder(0.25, 0.31, 0.42, GAME_PALETTE.sea, { emissive: GAME_PALETTE.deepTeal, emissiveIntensity: 0.7 })
    startNode.position.set((start.x - 4.5) * size, (start.y - 4.5) * size, 0.33)
    const finishNode = cylinder(0.25, 0.31, 0.42, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 0.8 })
    finishNode.position.set((finish.x - 4.5) * size, (finish.y - 4.5) * size, 0.33)
    this.add(startNode)
    this.add(finishNode)
    this.terminalMarker = addTerminalMarker(this.scene, -5.55, 0.35)
    // Keep Max in the room perimeter; the 10x10 cable-routing board is a no-walk zone.
    this.player = new TopDownPlayer(this.scene, { x: -7.2, y: 0.3 }, (x, y) =>
      x > -4.35 && x < 4.35 && y > -4.35 && y < 4.35,
    )
    window.addEventListener('keydown', this.interactHandler)
    window.addEventListener('keydown', this.keyHandler)
    this.drawPath()
  }

  update(delta: number) {
    const status = gameActions.getState().status
    this.player.update(delta, status === 'exploring')
    this.terminalMarker.visible = status === 'exploring'
    const ring = this.terminalMarker.getObjectByName('terminal-ring')
    if (ring) ring.rotation.z += delta * 0.8
  }

  private visit(x: number, y: number) {
    if (this.ended || gameActions.getState().status !== 'playing' || x < 0 || x > 9 || y < 0 || y > 9) return
    const key = `${x},${y}`
    if (this.obstacles.has(key)) {
      this.ended = true
      gameActions.lose(1)
      return
    }
    const current = this.path[this.path.length - 1]
    const dx = x - current.x
    const dy = y - current.y
    if (Math.abs(dx) + Math.abs(dy) !== 1) return
    const previous = this.path[this.path.length - 2]
    if (previous && x === previous.x && y === previous.y) {
      this.ended = true
      gameActions.lose(1)
      return
    }
    if (this.path.some((point) => point.x === x && point.y === y)) return
    this.path.push({ x, y })
    this.drawPath()
    if (x === finish.x && y === finish.y) {
      this.ended = true
      gameActions.win(1)
    }
  }

  private drawPath() {
    if (this.pathLine) {
      this.scene.remove(this.pathLine)
      this.pathLine.traverse((object) => {
        const mesh = object as THREE.Mesh
        mesh.geometry?.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
        materials.forEach((item) => item.dispose())
      })
    }
    if (this.path.length < 2) return
    const points = this.path.map(({ x, y }) => new THREE.Vector3((x - 4.5) * size, (y - 4.5) * size, 0.4))
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
    this.pathLine = new THREE.Group()
    this.pathLine.userData.noOutline = true
    const jacket = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), size * 0.25, 10, false),
      new THREE.MeshStandardMaterial({ color: GAME_PALETTE.deepTeal, metalness: 0.2, roughness: 0.52 }),
    )
    const corePoints = points.map((point) => new THREE.Vector3(point.x, point.y, point.z + size * 0.23))
    const coreCurve = new THREE.CatmullRomCurve3(corePoints, false, 'centripetal')
    const core = new THREE.Mesh(
      new THREE.TubeGeometry(coreCurve, Math.max(12, corePoints.length * 8), size * 0.035, 8, false),
      new THREE.MeshStandardMaterial({ color: GAME_PALETTE.cyan, emissive: GAME_PALETTE.sea, emissiveIntensity: 0.38, metalness: 0.35, roughness: 0.3 }),
    )
    this.pathLine.add(jacket, core)
    this.pathLine.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (mesh.isMesh) {
        mesh.castShadow = false
        mesh.receiveShadow = false
      }
    })
    this.add(this.pathLine)
  }

  dispose() {
    window.removeEventListener('keydown', this.interactHandler)
    window.removeEventListener('keydown', this.keyHandler)
    this.player?.dispose()
    super.dispose()
  }
}
