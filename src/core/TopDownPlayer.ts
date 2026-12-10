import * as THREE from 'three'
import { box, sphere } from './PrimitiveFactory'
import { GAME_PALETTE } from './palette'

export class TopDownPlayer {
  readonly group = new THREE.Group()
  private keys = new Set<string>()
  private readonly scene: THREE.Scene
  private readonly blocked: (x: number, y: number) => boolean
  private leftLeg = new THREE.Group()
  private rightLeg = new THREE.Group()
  private leftArm = new THREE.Group()
  private rightArm = new THREE.Group()
  private gait = 0
  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code) && !(event.target instanceof HTMLInputElement)) {
      this.keys.add(event.code)
      event.preventDefault()
    }
  }
  private readonly onKeyUp = (event: KeyboardEvent) => this.keys.delete(event.code)
  private readonly onBlur = () => this.keys.clear()

  constructor(
    scene: THREE.Scene,
    start: { x: number; y: number },
    blocked: (x: number, y: number) => boolean = () => false,
  ) {
    this.scene = scene
    this.blocked = blocked
    const backpack = box(0.43, 0.5, 0.25, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 0.25 })
    backpack.position.set(0, -0.04, 0.16)
    this.group.add(backpack)

    const torso = box(0.43, 0.54, 0.34, GAME_PALETTE.teal, { metalness: 0.28, roughness: 0.62 })
    torso.position.set(0, -0.05, 0.38)
    this.group.add(torso)
    const chest = box(0.28, 0.31, 0.07, GAME_PALETTE.cyan, { emissive: GAME_PALETTE.sea, emissiveIntensity: 0.5 })
    chest.position.set(0, -0.04, 0.59)
    this.group.add(chest)
    const chestMark = box(0.12, 0.07, 0.035, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 0.7 })
    chestMark.position.set(0, -0.02, 0.64)
    this.group.add(chestMark)
    const belt = box(0.45, 0.1, 0.3, GAME_PALETTE.deepTeal, { metalness: 0.45 })
    belt.position.set(0, -0.31, 0.4)
    this.group.add(belt)

    this.leftLeg.position.set(-0.13, -0.34, 0.25)
    this.rightLeg.position.set(0.13, -0.34, 0.25)
    for (const leg of [this.leftLeg, this.rightLeg]) {
      const color = GAME_PALETTE.teal
      const thigh = box(0.18, 0.37, 0.24, color)
      thigh.position.set(0, -0.15, 0.02)
      const knee = box(0.19, 0.1, 0.27, GAME_PALETTE.pink, { metalness: 0.3 })
      knee.position.set(0, -0.28, 0.05)
      const boot = box(0.22, 0.16, 0.32, GAME_PALETTE.deepTeal, { metalness: 0.35 })
      boot.position.set(0, -0.37, 0.04)
      leg.add(thigh, knee, boot)
      this.group.add(leg)
    }

    this.leftArm.position.set(-0.25, 0.05, 0.4)
    this.rightArm.position.set(0.25, 0.05, 0.4)
    for (const [arm, side] of [[this.leftArm, -1], [this.rightArm, 1]] as const) {
      const shoulder = box(0.2, 0.22, 0.28, GAME_PALETTE.sea)
      shoulder.position.set(side * 0.015, -0.02, 0)
      const sleeve = box(0.17, 0.34, 0.24, GAME_PALETTE.teal)
      sleeve.position.set(side * 0.025, -0.23, -0.02)
      const glove = sphere(0.115, GAME_PALETTE.pink, { metalness: 0.2 })
      glove.position.set(side * 0.025, -0.42, 0)
      arm.add(shoulder, sleeve, glove)
      this.group.add(arm)
    }

    const neck = box(0.17, 0.12, 0.19, '#D19A6C')
    neck.position.set(0, 0.26, 0.44)
    const head = sphere(0.25, GAME_PALETTE.skin)
    head.position.set(0, 0.42, 0.49)
    const hair = sphere(0.26, GAME_PALETTE.hair)
    hair.scale.set(1, 0.53, 0.5)
    hair.position.set(0, 0.58, 0.55)
    const leftEye = sphere(0.028, GAME_PALETTE.ink)
    leftEye.position.set(-0.075, 0.43, 0.72)
    const rightEye = sphere(0.028, GAME_PALETTE.ink)
    rightEye.position.set(0.075, 0.43, 0.72)
    const nose = sphere(0.035, '#BD805E')
    nose.position.set(0, 0.36, 0.73)
    this.group.add(neck, head, hair, leftEye, rightEye, nose)

    const helmet = sphere(0.36, GAME_PALETTE.cyan, { transparent: true, opacity: 0.24, roughness: 0.1, metalness: 0.2, side: THREE.DoubleSide })
    helmet.position.set(0, 0.43, 0.5)
    const helmetRim = box(0.48, 0.055, 0.07, GAME_PALETTE.sea, { emissive: GAME_PALETTE.deepTeal, emissiveIntensity: 0.65, metalness: 0.4 })
    helmetRim.position.set(0, 0.19, 0.7)
    const lamp = sphere(0.065, GAME_PALETTE.pink, { emissive: GAME_PALETTE.berry, emissiveIntensity: 1.7 })
    lamp.position.set(0, 0.7, 0.51)
    this.group.add(helmet, helmetRim, lamp)
    this.group.position.set(start.x, start.y, 0.55)
    this.scene.add(this.group)
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
  }

  update(delta: number, enabled: boolean) {
    if (!enabled) {
      this.leftLeg.rotation.z = THREE.MathUtils.damp(this.leftLeg.rotation.z, 0, 10, delta)
      this.rightLeg.rotation.z = THREE.MathUtils.damp(this.rightLeg.rotation.z, 0, 10, delta)
      this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0, 10, delta)
      this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 10, delta)
      this.group.position.z = THREE.MathUtils.damp(this.group.position.z, 0.55, 10, delta)
      return
    }
    let dx = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'))
    let dy = Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'))
    if (dx === 0 && dy === 0) {
      this.leftLeg.rotation.z = THREE.MathUtils.damp(this.leftLeg.rotation.z, 0, 8, delta)
      this.rightLeg.rotation.z = THREE.MathUtils.damp(this.rightLeg.rotation.z, 0, 8, delta)
      this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0, 8, delta)
      this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 8, delta)
      this.group.position.z = THREE.MathUtils.damp(this.group.position.z, 0.55, 8, delta)
      return
    }
    const length = Math.hypot(dx, dy)
    dx /= length
    dy /= length
    const step = 3.25 * delta
    const previousX = this.group.position.x
    const previousY = this.group.position.y
    const nextX = THREE.MathUtils.clamp(this.group.position.x + dx * step, -8.05, 8.05)
    const nextY = THREE.MathUtils.clamp(this.group.position.y + dy * step, -4.02, 4.02)
    if (!this.blocked(nextX, this.group.position.y)) this.group.position.x = nextX
    if (!this.blocked(this.group.position.x, nextY)) this.group.position.y = nextY
    const moving = Math.hypot(this.group.position.x - previousX, this.group.position.y - previousY) > 0.0001
    if (moving) {
      this.gait += delta * 11
      const stride = Math.sin(this.gait) * 0.48
      this.leftLeg.rotation.z = stride
      this.rightLeg.rotation.z = -stride
      this.leftArm.rotation.z = -stride * 0.48
      this.rightArm.rotation.z = stride * 0.48
      this.group.position.z = 0.55 + Math.abs(stride) * 0.035
    } else {
      this.leftLeg.rotation.z = THREE.MathUtils.damp(this.leftLeg.rotation.z, 0, 8, delta)
      this.rightLeg.rotation.z = THREE.MathUtils.damp(this.rightLeg.rotation.z, 0, 8, delta)
      this.leftArm.rotation.z = THREE.MathUtils.damp(this.leftArm.rotation.z, 0, 8, delta)
      this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 8, delta)
      this.group.position.z = THREE.MathUtils.damp(this.group.position.z, 0.55, 8, delta)
    }
  }

  isNear(point: { x: number; y: number }, radius = 0.9) {
    return this.group.position.distanceTo(new THREE.Vector3(point.x, point.y, this.group.position.z)) <= radius
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    this.keys.clear()
  }
}
