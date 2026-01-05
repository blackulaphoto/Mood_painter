/**
 * Particle System
 * Manages collection of particles for atmospheric mist visualization
 * Handles emission, aging, cleanup, and rendering
 */

import * as THREE from 'three'
import { Particle } from './Particle'
import { HSLColor } from '../../types/palette'
import { MAX_PARTICLES, PARTICLES_PER_NOTE } from '../../utils/constants'

export interface EmissionConfig {
  color: HSLColor
  count?: number
  spread?: number
  speed?: number
}

export class ParticleSystem {
  private particles: Particle[]
  private particlePool: Particle[] // Reusable particles (object pooling)
  private maxParticles: number
  private lastUpdateTime: number

  constructor(maxParticles: number = MAX_PARTICLES) {
    this.maxParticles = maxParticles
    this.particles = []
    this.particlePool = []
    this.lastUpdateTime = Date.now()
  }

  /**
   * Emit new particles
   * @param config - Emission configuration
   */
  emit(config: EmissionConfig): void {
    const count = config.count || PARTICLES_PER_NOTE
    const spread = config.spread || 2.0
    const speed = config.speed || 1.0

    for (let i = 0; i < count; i++) {
      // Check if at max capacity
      if (this.particles.length >= this.maxParticles) {
        break
      }

      // Random position within spread radius
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * spread * 0.6
      const position = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.random() * spread * 0.5,
        Math.sin(angle) * radius
      )

      // Soft velocity with upward drift for a misty cloud
      const velocityAngle = Math.random() * Math.PI * 2
      const velocityMagnitude = (Math.random() * 0.4 + 0.4) * speed
      const velocity = new THREE.Vector3(
        Math.cos(velocityAngle) * velocityMagnitude * 0.3,
        (Math.random() * 0.5 + 0.3) * velocityMagnitude,
        Math.sin(velocityAngle) * velocityMagnitude * 0.3
      )

      // Get or create particle
      const particle = this.getParticle()
      const color = this.applyColorVariance(config.color)
      particle.reset({
        position,
        velocity,
        color,
        size: Math.random() * 30 + 20
      })

      this.particles.push(particle)
    }
  }

  /**
   * Update all particles
   * @param deltaTime - Optional delta time in seconds (auto-calculated if not provided)
   */
  update(deltaTime?: number): void {
    // Calculate delta time if not provided
    const now = Date.now()
    const dt = deltaTime !== undefined ? deltaTime : (now - this.lastUpdateTime) / 1000
    this.lastUpdateTime = now

    // Update all particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i]
      particle.update(dt)

      // Remove dead particles
      if (particle.isDead) {
        this.particles.splice(i, 1)
        this.returnToPool(particle)
      }
    }
  }

  /**
   * Get a particle (from pool or create new)
   */
  private getParticle(): Particle {
    if (this.particlePool.length > 0) {
      return this.particlePool.pop()!
    }

    // Create new particle if pool is empty
    return new Particle({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      color: { h: 0, s: 50, l: 50 }
    })
  }

  /**
   * Return particle to pool for reuse
   */
  private returnToPool(particle: Particle): void {
    this.particlePool.push(particle)
  }

  /**
   * Get all active particles
   */
  getParticles(): Particle[] {
    return [...this.particles] // Return copy to prevent external modification
  }

  /**
   * Get count of active particles
   */
  getCount(): number {
    return this.particles.length
  }

  /**
   * Check if system is at max capacity
   */
  isFull(): boolean {
    return this.particles.length >= this.maxParticles
  }

  /**
   * Get available capacity
   */
  getAvailableCapacity(): number {
    return this.maxParticles - this.particles.length
  }

  /**
   * Clear all particles
   */
  clear(): void {
    // Return all particles to pool
    this.particles.forEach(particle => {
      particle.kill()
      this.returnToPool(particle)
    })
    this.particles = []
  }

  /**
   * Get statistics
   */
  getStats(): {
    active: number
    pooled: number
    max: number
    isFull: boolean
    capacity: number
  } {
    return {
      active: this.particles.length,
      pooled: this.particlePool.length,
      max: this.maxParticles,
      isFull: this.isFull(),
      capacity: this.getAvailableCapacity()
    }
  }

  /**
   * Get particles as Three.js BufferGeometry positions and colors
   * Optimized for GPU rendering
   */
  getBufferGeometryData(): {
    positions: Float32Array
    colors: Float32Array
    opacities: Float32Array
    sizes: Float32Array
    count: number
  } {
    const count = this.particles.length
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const opacities = new Float32Array(count)
    const sizes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const particle = this.particles[i]
      const rgb = particle.getRGB()

      // Position
      positions[i * 3] = particle.position.x
      positions[i * 3 + 1] = particle.position.y
      positions[i * 3 + 2] = particle.position.z

      // Color
      colors[i * 3] = rgb.r
      colors[i * 3 + 1] = rgb.g
      colors[i * 3 + 2] = rgb.b

      // Opacity
      opacities[i] = particle.opacity

      // Size
      sizes[i] = particle.size
    }

    return { positions, colors, opacities, sizes, count }
  }

  /**
   * Add painterly depth by varying lightness/saturation per particle
   */
  private applyColorVariance(color: HSLColor): HSLColor {
    const hueJitter = (Math.random() - 0.5) * 6
    const saturationJitter = (Math.random() - 0.5) * 12
    const lightnessJitter = (Math.random() - 0.5) * 18

    return {
      h: (color.h + hueJitter + 360) % 360,
      s: Math.max(20, Math.min(100, color.s + saturationJitter)),
      l: Math.max(8, Math.min(92, color.l + lightnessJitter))
    }
  }

  /**
   * Dispose of all resources
   */
  dispose(): void {
    this.clear()
    this.particlePool = []
  }
}
