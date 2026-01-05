/**
 * Particle
 * Represents a single particle in the atmospheric mist system
 * Manages particle lifecycle: birth → aging → fading → death
 */

import * as THREE from 'three'
import { HSLColor } from '../../types/palette'
import { PARTICLE_LIFESPAN } from '../../utils/constants'

export interface ParticleConfig {
  position: THREE.Vector3
  velocity: THREE.Vector3
  color: HSLColor
  size?: number
  lifespan?: number
}

export class Particle {
  public id: string
  public position: THREE.Vector3
  public velocity: THREE.Vector3
  public color: HSLColor
  public size: number
  public age: number
  public lifespan: number
  public opacity: number
  public isDead: boolean
  private baseOpacity: number
  private sizeGrowth: number
  private driftSeed: number

  constructor(config: ParticleConfig) {
    this.id = `particle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    this.position = config.position.clone()
    this.velocity = config.velocity.clone()
    this.color = { ...config.color }
    this.size = config.size || 1.0
    this.lifespan = config.lifespan || PARTICLE_LIFESPAN
    this.age = 0
    this.opacity = 1.0
    this.isDead = false
    this.baseOpacity = 0.2
    this.sizeGrowth = 6
    this.driftSeed = Math.random() * Math.PI * 2
  }

  /**
   * Update particle state
   * @param deltaTime - Time elapsed since last update (seconds)
   */
  update(deltaTime: number): void {
    if (this.isDead) {
      return
    }

    // Age the particle
    this.age += deltaTime

    // Gentle upward lift and center pull to encourage mixing
    const centerPull = this.position.clone().multiplyScalar(-0.02)
    this.velocity.addScaledVector(centerPull, deltaTime)
    this.velocity.y += 0.16 * deltaTime

    // Subtle swirling drift
    const swirlPhase = (this.age + this.driftSeed) * 1.5
    this.velocity.x += Math.sin(swirlPhase + this.position.z) * 0.08 * deltaTime
    this.velocity.z += Math.cos(swirlPhase * 1.2 + this.position.x) * 0.08 * deltaTime

    // Update position based on velocity
    this.position.x += this.velocity.x * deltaTime
    this.position.y += this.velocity.y * deltaTime
    this.position.z += this.velocity.z * deltaTime

    // Apply velocity damping (slow down over time)
    const damping = 0.992
    this.velocity.multiplyScalar(damping)

    // Update opacity and size (misty growth + fade)
    const lifeProgress = this.age / this.lifespan
    this.opacity = this.baseOpacity * (1.0 - Math.pow(lifeProgress, 1.2))
    this.size += this.sizeGrowth * deltaTime

    // Check if particle should die
    if (this.age >= this.lifespan) {
      this.kill()
    }
  }

  /**
   * Mark particle as dead
   */
  kill(): void {
    this.isDead = true
    this.opacity = 0
  }

  /**
   * Reset particle with new configuration
   * Allows particle reuse instead of creating new objects
   */
  reset(config: ParticleConfig): void {
    this.position.copy(config.position)
    this.velocity.copy(config.velocity)
    this.color = { ...config.color }
    this.size = config.size || 1.0
    this.lifespan = config.lifespan || PARTICLE_LIFESPAN
    this.age = 0
    this.baseOpacity = Math.random() * 0.25 + 0.1
    this.sizeGrowth = Math.random() * 10 + 4
    this.opacity = this.baseOpacity
    this.isDead = false
    this.driftSeed = Math.random() * Math.PI * 2
  }

  /**
   * Get particle progress (0-1, where 1 is end of life)
   */
  getLifeProgress(): number {
    return Math.min(this.age / this.lifespan, 1.0)
  }

  /**
   * Get color as Three.js Color object
   */
  getThreeColor(): THREE.Color {
    // Convert HSL to RGB for Three.js
    const h = this.color.h / 360 // Three.js expects hue in 0-1 range
    const s = this.color.s / 100
    const l = this.color.l / 100
    
    return new THREE.Color().setHSL(h, s, l)
  }

  /**
   * Get color as RGB object
   */
  getRGB(): { r: number; g: number; b: number } {
    const threeColor = this.getThreeColor()
    return {
      r: threeColor.r,
      g: threeColor.g,
      b: threeColor.b
    }
  }

  /**
   * Check if particle is still alive
   */
  isAlive(): boolean {
    return !this.isDead
  }

  /**
   * Get distance from origin
   */
  getDistanceFromOrigin(): number {
    return this.position.length()
  }

  /**
   * Clone this particle
   */
  clone(): Particle {
    return new Particle({
      position: this.position.clone(),
      velocity: this.velocity.clone(),
      color: { ...this.color },
      size: this.size,
      lifespan: this.lifespan
    })
  }

  /**
   * Get particle state as plain object
   */
  toJSON(): {
    id: string
    position: { x: number; y: number; z: number }
    velocity: { x: number; y: number; z: number }
    color: HSLColor
    age: number
    lifespan: number
    opacity: number
    isDead: boolean
  } {
    return {
      id: this.id,
      position: { x: this.position.x, y: this.position.y, z: this.position.z },
      velocity: { x: this.velocity.x, y: this.velocity.y, z: this.velocity.z },
      color: this.color,
      age: this.age,
      lifespan: this.lifespan,
      opacity: this.opacity,
      isDead: this.isDead
    }
  }
}
