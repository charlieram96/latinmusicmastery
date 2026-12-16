import * as THREE from 'three'
import { HIT_Z, type StageLane } from './model'

/** A hollow target stays visible around an arriving note. All targets share one draw call. */
export function strikeStrip(lanes: readonly StageLane[], y: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.beginPath()
  ctx.roundRect(7, 7, 242, 114, 24)
  ctx.fillStyle = 'rgba(255,255,255,.13)'
  ctx.fill()
  ctx.lineWidth = 9
  ctx.strokeStyle = 'white'
  ctx.stroke()
  for (const x of [5, 228]) ctx.fillRect(x, 52, 23, 24)
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, fog: false,
    }), lanes.length,
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  const transform = new THREE.Matrix4()
  lanes.forEach((lane, i) => {
    transform.makeScale(Math.min(lane.width * 1.16, 3.5), 1, 1.04)
    transform.setPosition(lane.x, y, HIT_Z)
    mesh.setMatrixAt(i, transform)
  })
  return mesh
}
