import * as THREE from 'three'
import { GAME_PALETTE } from '../palette'

export abstract class BaseScene {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 100)
  protected raycaster = new THREE.Raycaster()
  protected pointer = new THREE.Vector2()
  protected interactables: THREE.Object3D[] = []
  protected elapsed = 0
  private disposed = false
  private retroFinished = false

  constructor() {
    this.camera.position.set(0, 0, 20)
    this.camera.lookAt(0, 0, 0)
    this.scene.add(new THREE.AmbientLight(GAME_PALETTE.text, 1.55))
    const light = new THREE.DirectionalLight(GAME_PALETTE.cyan, 1.45)
    light.position.set(-4, 7, 9)
    light.castShadow = true
    light.shadow.mapSize.set(1024, 1024)
    light.shadow.camera.left = -10
    light.shadow.camera.right = 10
    light.shadow.camera.top = 8
    light.shadow.camera.bottom = -8
    light.shadow.bias = -0.00035
    this.scene.add(light)
  }

  protected abstract create(): void
  update(_delta: number): void {}

  protected finishCreate() {
    const meshes: THREE.Mesh[] = []
    this.scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh && !object.userData.noOutline && !object.userData.isOutline) meshes.push(object as THREE.Mesh)
    })
    meshes.forEach((mesh) => this.outlineMesh(mesh))
    this.retroFinished = true
  }

  private outlineMesh(mesh: THREE.Mesh) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    if (mesh.userData.noOutline || materials.some((item) => item.transparent && item.opacity < 0.12)) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    const outline = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: GAME_PALETTE.wine, side: THREE.BackSide, depthWrite: true }))
    outline.position.z = -0.025
    outline.scale.set(1.075, 1.075, 1.025)
    outline.renderOrder = mesh.renderOrder - 1
    outline.userData.isOutline = true
    outline.userData.noOutline = true
    outline.castShadow = false
    outline.raycast = () => []
    mesh.add(outline)
  }

  onPointerDown(event: PointerEvent, canvas: HTMLCanvasElement) {
    const bounds = canvas.getBoundingClientRect()
    this.pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.interactables, true)[0]
    if (hit) this.handleHit(hit.object, hit.point)
  }

  protected handleHit(_object: THREE.Object3D, _point: THREE.Vector3): void {}

  protected add<T extends THREE.Object3D>(object: T, interactive = false): T {
    this.scene.add(object)
    if (interactive) this.interactables.push(object)
    const mesh = object as unknown as THREE.Mesh
    if (this.retroFinished && mesh.isMesh) this.outlineMesh(mesh)
    return object
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      mesh.geometry?.dispose()
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
      materials.forEach((item) => {
        const textured = item as THREE.Material & { map?: THREE.Texture }
        textured.map?.dispose()
        item.dispose()
      })
    })
    this.interactables = []
  }
}
