import * as THREE from 'three'
import { BaseScene } from './scenes/BaseScene'

export class SceneManager {
  readonly renderer: THREE.WebGLRenderer
  private activeScene: BaseScene | null = null
  private frame = 0
  private previous = 0
  private resizeObserver: ResizeObserver
  private readonly host: HTMLElement
  private readonly onPointerDown = (event: PointerEvent) => {
    if (this.activeScene) this.activeScene.onPointerDown(event, this.renderer.domElement)
  }

  constructor(host: HTMLElement) {
    this.host = host
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.domElement.className = 'game-canvas'
    this.renderer.domElement.setAttribute('aria-label', 'Игровое поле')
    host.appendChild(this.renderer.domElement)
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(host)
    this.resize()
    this.frame = requestAnimationFrame(this.animate)
  }

  setScene(scene: BaseScene | null) {
    if (scene === this.activeScene) return
    this.activeScene?.dispose()
    this.activeScene = scene
    this.resize()
  }

  private resize = () => {
    const width = Math.max(1, this.host.clientWidth)
    const height = Math.max(1, this.host.clientHeight)
    this.renderer.setSize(width, height, false)
    const aspect = width / height
    const viewHeight = 10
    const viewWidth = viewHeight * aspect
    if (this.activeScene) {
      this.activeScene.camera.left = -viewWidth / 2
      this.activeScene.camera.right = viewWidth / 2
      this.activeScene.camera.top = viewHeight / 2
      this.activeScene.camera.bottom = -viewHeight / 2
      this.activeScene.camera.updateProjectionMatrix()
    }
  }

  private animate = (now: number) => {
    const delta = Math.min((now - this.previous) / 1000 || 0, 0.05)
    this.previous = now
    if (this.activeScene) {
      this.activeScene.update(delta)
      this.renderer.render(this.activeScene.scene, this.activeScene.camera)
    } else {
      this.renderer.clear()
    }
    this.frame = requestAnimationFrame(this.animate)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown)
    this.activeScene?.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
