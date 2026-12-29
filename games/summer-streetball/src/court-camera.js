import * as T from '../vendor/three.module.min.js'

import { MID } from './match.js'

import { Sideline } from './sideline.js'

export class CourtCamera extends Sideline {
  camera = new T.PerspectiveCamera(42, 1, 0.065, 155)
  update(state, dt, reduced) {
    super.update(state, dt, reduced)
    const { camera, w, h, u, v, s, c, distance: d, sin, cos, focal, cx, cy } = this
    camera.aspect = w / h
    camera.fov = (360 / Math.PI) * Math.atan(h / (2 * focal))
    camera.position.set(v + d * cos * c, d * sin, MID - u + d * cos * s)
    camera.lookAt(v, 0, MID - u)
    camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
    camera.updateMatrixWorld()
  }
}
