import * as THREE from 'three'
import { GAME_PALETTE } from './palette'

export function material(color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.12, ...options })
}

export function box(width: number, height: number, depth: number, color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color, options))
}

export function sphere(radius: number, color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), material(color, options))
}

export function cylinder(radiusTop: number, radiusBottom: number, height: number, color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 20), material(color, options))
}

export function addMax(group: THREE.Object3D, x = 0, y = 0) {
  const body = box(0.66, 0.86, 0.28, GAME_PALETTE.teal)
  body.position.set(x, y, 0.3)
  group.add(body)
  const shirtPatch = box(0.34, 0.84, 0.3, GAME_PALETTE.pink)
  shirtPatch.position.set(x, y, 0.32)
  group.add(shirtPatch)
  const head = sphere(0.36, GAME_PALETTE.skin)
  head.position.set(x, y + 0.72, 0.35)
  group.add(head)
  const hair = sphere(0.37, GAME_PALETTE.hair)
  hair.scale.set(1, 0.55, 0.72)
  hair.position.set(x, y + 0.92, 0.39)
  group.add(hair)
  const helmet = sphere(0.51, GAME_PALETTE.cyan, { transparent: true, opacity: 0.17, roughness: 0.16, metalness: 0.1, side: THREE.DoubleSide })
  helmet.position.set(x, y + 0.73, 0.34)
  group.add(helmet)
}

export function addBackdrop(scene: THREE.Scene, color = GAME_PALETTE.wine) {
  scene.background = new THREE.Color(color)
  const tileCanvas = document.createElement('canvas')
  tileCanvas.width = 64
  tileCanvas.height = 64
  const context = tileCanvas.getContext('2d')
  if (context) {
    context.fillStyle = GAME_PALETTE.plum
    context.fillRect(0, 0, 64, 64)
    context.fillStyle = GAME_PALETTE.berry
    context.fillRect(2, 2, 29, 29)
    context.fillRect(34, 34, 28, 28)
    context.fillStyle = GAME_PALETTE.sea
    context.fillRect(2, 1, 30, 2)
    context.fillRect(1, 2, 2, 29)
    context.fillStyle = GAME_PALETTE.wine
    context.fillRect(0, 62, 64, 2)
    context.fillRect(62, 0, 2, 64)
    context.fillStyle = GAME_PALETTE.pink
    context.fillRect(53, 8, 4, 4)
    context.fillStyle = GAME_PALETTE.cyan
    context.fillRect(8, 48, 3, 3)
  }
  const tileTexture = new THREE.CanvasTexture(tileCanvas)
  tileTexture.colorSpace = THREE.SRGBColorSpace
  tileTexture.wrapS = THREE.RepeatWrapping
  tileTexture.wrapT = THREE.RepeatWrapping
  tileTexture.repeat.set(17, 9)
  tileTexture.magFilter = THREE.NearestFilter
  tileTexture.minFilter = THREE.NearestFilter
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(17, 9), material('#ffffff', { map: tileTexture, roughness: 0.92 }))
  floor.position.z = -0.7
  floor.userData.noOutline = true
  floor.receiveShadow = true
  scene.add(floor)
  const wallColor = GAME_PALETTE.teal
  const topWall = box(17.7, 0.48, 0.7, wallColor, { roughness: 0.88 })
  topWall.position.set(0, 4.72, -0.08)
  const bottomWall = box(17.7, 0.48, 0.7, wallColor, { roughness: 0.88 })
  bottomWall.position.set(0, -4.72, -0.08)
  const leftWall = box(0.48, 9, 0.7, wallColor, { roughness: 0.88 })
  leftWall.position.set(-8.62, 0, -0.08)
  const rightWall = box(0.48, 9, 0.7, wallColor, { roughness: 0.88 })
  rightWall.position.set(8.62, 0, -0.08)
  scene.add(topWall, bottomWall, leftWall, rightWall)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7.9, -3.95, -0.23), new THREE.Vector3(-7.1, -3.95, -0.22),
    new THREE.Vector3(-6.8, -3.6, -0.22), new THREE.Vector3(-2.4, -3.6, -0.22),
    new THREE.Vector3(-2.1, -3.25, -0.22), new THREE.Vector3(5.8, -3.25, -0.22),
    new THREE.Vector3(6.1, -2.95, -0.22), new THREE.Vector3(7.9, -2.95, -0.22),
  ])
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 48, 0.055, 6, false), material(GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 0.4, metalness: 0.35 }))
  cable.userData.noOutline = true
  scene.add(cable)
}

export function addTerminalMarker(scene: THREE.Scene, x: number, y: number) {
  const group = new THREE.Group()
  group.name = 'interaction-terminal'
  group.position.set(x, y, 0)
  const pad = box(1.25, 1.05, 0.12, GAME_PALETTE.berry, { emissive: GAME_PALETTE.wine, emissiveIntensity: 0.7, metalness: 0.35 })
  pad.position.z = -0.18
  group.add(pad)
  const crossbar = box(1.05, 0.12, 0.1, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 1.1 })
  crossbar.position.set(0, -0.34, -0.08)
  group.add(crossbar)
  const post = box(0.2, 0.2, 0.82, GAME_PALETTE.sea, { emissive: GAME_PALETTE.deepTeal, emissiveIntensity: 0.9, metalness: 0.4 })
  post.position.set(0, 0, 0.35)
  group.add(post)
  const core = sphere(0.25, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 2.1, metalness: 0.2 })
  core.position.set(0, 0, 0.9)
  group.add(core)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.065, 6, 20), material(GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 1.35, metalness: 0.45 }))
  ring.position.z = 0.42
  ring.name = 'terminal-ring'
  group.add(ring)

  const labelCanvas = document.createElement('canvas')
  labelCanvas.width = 192
  labelCanvas.height = 64
  const context = labelCanvas.getContext('2d')
  if (context) {
    context.fillStyle = GAME_PALETTE.wine
    context.fillRect(2, 2, 188, 60)
    context.strokeStyle = GAME_PALETTE.pink
    context.lineWidth = 4
    context.strokeRect(3, 3, 186, 58)
    context.fillStyle = GAME_PALETTE.cyan
    context.font = 'bold 20px monospace'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText('PRESS E', 96, 33)
  }
  const labelTexture = new THREE.CanvasTexture(labelCanvas)
  labelTexture.colorSpace = THREE.SRGBColorSpace
  labelTexture.magFilter = THREE.NearestFilter
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture, transparent: true, depthTest: false, depthWrite: false }))
  label.position.set(0, 1.15, 1.1)
  label.scale.set(1.65, 0.55, 1)
  label.renderOrder = 8
  group.add(label)
  scene.add(group)
  return group
}
