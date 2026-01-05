/**
 * Visual Type Definitions
 * Defines types for particles and Three.js rendering
 */

import * as THREE from 'three'
import { HSLColor } from './palette'

export interface ParticleData {
  id: string
  position: THREE.Vector3
  velocity: THREE.Vector3
  color: HSLColor
  opacity: number
  age: number
  lifespan: number
}
