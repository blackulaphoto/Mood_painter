import { describe, it, expect, beforeEach } from 'vitest'
import * as THREE from 'three'
import { Particle } from '../../src/core/visual/Particle'
import { PARTICLE_LIFESPAN } from '../../src/utils/constants'

describe('T12: Particle', () => {
  let particle: Particle

  beforeEach(() => {
    particle = new Particle({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(1, 0.5, 0.2),
      color: { h: 0, s: 80, l: 50 }
    })
  })

  describe('constructor', () => {
    it('should create particle with required properties', () => {
      expect(particle.id).toBeTruthy()
      expect(particle.position).toBeInstanceOf(THREE.Vector3)
      expect(particle.velocity).toBeInstanceOf(THREE.Vector3)
      expect(particle.color).toHaveProperty('h')
      expect(particle.color).toHaveProperty('s')
      expect(particle.color).toHaveProperty('l')
    })

    it('should initialize with default values', () => {
      expect(particle.age).toBe(0)
      expect(particle.opacity).toBe(1.0)
      expect(particle.isDead).toBe(false)
      expect(particle.size).toBe(1.0)
    })

    it('should use default lifespan', () => {
      expect(particle.lifespan).toBe(PARTICLE_LIFESPAN)
    })

    it('should accept custom size', () => {
      const customParticle = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 },
        size: 2.5
      })

      expect(customParticle.size).toBe(2.5)
    })

    it('should accept custom lifespan', () => {
      const customParticle = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 },
        lifespan: 5.0
      })

      expect(customParticle.lifespan).toBe(5.0)
    })

    it('should clone vectors (not reference)', () => {
      const pos = new THREE.Vector3(1, 2, 3)
      const vel = new THREE.Vector3(4, 5, 6)

      const p = new Particle({
        position: pos,
        velocity: vel,
        color: { h: 0, s: 50, l: 50 }
      })

      // Modify original vectors
      pos.set(10, 20, 30)
      vel.set(40, 50, 60)

      // Particle should have original values
      expect(p.position.x).toBe(1)
      expect(p.velocity.x).toBe(4)
    })

    it('should generate unique IDs', () => {
      const p1 = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 }
      })

      const p2 = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 }
      })

      expect(p1.id).not.toBe(p2.id)
    })
  })

  describe('update', () => {
    it('should increase age', () => {
      expect(particle.age).toBe(0)
      
      particle.update(0.1)
      expect(particle.age).toBe(0.1)
      
      particle.update(0.2)
      expect(particle.age).toBe(0.3)
    })

    it('should update position based on velocity', () => {
      const initialPos = particle.position.clone()
      const velocity = particle.velocity.clone()

      particle.update(1.0) // 1 second

      expect(particle.position.x).toBeCloseTo(initialPos.x + velocity.x, 1)
      expect(particle.position.y).toBeCloseTo(initialPos.y + velocity.y, 1)
      expect(particle.position.z).toBeCloseTo(initialPos.z + velocity.z, 1)
    })

    it('should apply velocity damping', () => {
      const initialVelocity = particle.velocity.length()

      particle.update(1.0)

      const newVelocity = particle.velocity.length()
      expect(newVelocity).toBeLessThan(initialVelocity)
    })

    it('should fade opacity over time', () => {
      expect(particle.opacity).toBe(1.0)

      // Age halfway through lifespan
      particle.update(PARTICLE_LIFESPAN / 2)
      expect(particle.opacity).toBeCloseTo(0.5, 1)

      // Age to end of lifespan
      particle.update(PARTICLE_LIFESPAN / 2)
      expect(particle.opacity).toBeCloseTo(0, 1)
    })

    it('should kill particle after lifespan', () => {
      expect(particle.isDead).toBe(false)

      particle.update(PARTICLE_LIFESPAN + 1)

      expect(particle.isDead).toBe(true)
    })

    it('should not update if already dead', () => {
      particle.kill()
      const ageBefore = particle.age

      particle.update(1.0)

      expect(particle.age).toBe(ageBefore)
    })

    it('should handle small deltaTime', () => {
      particle.update(0.001)
      expect(particle.age).toBe(0.001)
    })

    it('should handle large deltaTime', () => {
      particle.update(10.0)
      expect(particle.isDead).toBe(true)
    })
  })

  describe('kill', () => {
    it('should mark particle as dead', () => {
      expect(particle.isDead).toBe(false)

      particle.kill()

      expect(particle.isDead).toBe(true)
    })

    it('should set opacity to 0', () => {
      particle.kill()
      expect(particle.opacity).toBe(0)
    })

    it('should handle multiple kill calls', () => {
      particle.kill()
      particle.kill()
      particle.kill()

      expect(particle.isDead).toBe(true)
    })
  })

  describe('reset', () => {
    it('should reset particle to new state', () => {
      // Age and kill particle
      particle.update(5.0)
      particle.kill()

      expect(particle.isDead).toBe(true)
      expect(particle.age).toBeGreaterThan(0)

      // Reset
      particle.reset({
        position: new THREE.Vector3(5, 5, 5),
        velocity: new THREE.Vector3(0.5, 0.5, 0.5),
        color: { h: 120, s: 70, l: 60 }
      })

      expect(particle.isDead).toBe(false)
      expect(particle.age).toBe(0)
      expect(particle.opacity).toBe(1.0)
      expect(particle.position.x).toBe(5)
      expect(particle.color.h).toBe(120)
    })

    it('should use new lifespan if provided', () => {
      particle.reset({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 },
        lifespan: 3.0
      })

      expect(particle.lifespan).toBe(3.0)
    })

    it('should use default lifespan if not provided', () => {
      particle.reset({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 }
      })

      expect(particle.lifespan).toBe(PARTICLE_LIFESPAN)
    })
  })

  describe('getLifeProgress', () => {
    it('should return 0 for new particle', () => {
      expect(particle.getLifeProgress()).toBe(0)
    })

    it('should return 0.5 at halfway through life', () => {
      particle.update(PARTICLE_LIFESPAN / 2)
      expect(particle.getLifeProgress()).toBeCloseTo(0.5, 1)
    })

    it('should return 1 at end of life', () => {
      particle.update(PARTICLE_LIFESPAN)
      expect(particle.getLifeProgress()).toBeCloseTo(1.0, 1)
    })

    it('should not exceed 1', () => {
      particle.update(PARTICLE_LIFESPAN * 2)
      expect(particle.getLifeProgress()).toBe(1.0)
    })
  })

  describe('getThreeColor', () => {
    it('should return Three.js Color object', () => {
      const color = particle.getThreeColor()
      expect(color).toBeInstanceOf(THREE.Color)
    })

    it('should convert red (h:0) correctly', () => {
      const redParticle = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 100, l: 50 }
      })

      const color = redParticle.getThreeColor()
      expect(color.r).toBeGreaterThan(0.9)
      expect(color.g).toBeLessThan(0.1)
      expect(color.b).toBeLessThan(0.1)
    })

    it('should convert green (h:120) correctly', () => {
      const greenParticle = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 120, s: 100, l: 50 }
      })

      const color = greenParticle.getThreeColor()
      expect(color.g).toBeGreaterThan(0.9)
      expect(color.r).toBeLessThan(0.1)
      expect(color.b).toBeLessThan(0.1)
    })

    it('should convert blue (h:240) correctly', () => {
      const blueParticle = new Particle({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 240, s: 100, l: 50 }
      })

      const color = blueParticle.getThreeColor()
      expect(color.b).toBeGreaterThan(0.9)
      expect(color.r).toBeLessThan(0.1)
      expect(color.g).toBeLessThan(0.1)
    })
  })

  describe('getRGB', () => {
    it('should return RGB object', () => {
      const rgb = particle.getRGB()
      
      expect(rgb).toHaveProperty('r')
      expect(rgb).toHaveProperty('g')
      expect(rgb).toHaveProperty('b')
      expect(rgb.r).toBeGreaterThanOrEqual(0)
      expect(rgb.r).toBeLessThanOrEqual(1)
    })

    it('should match getThreeColor output', () => {
      const rgb = particle.getRGB()
      const threeColor = particle.getThreeColor()

      expect(rgb.r).toBe(threeColor.r)
      expect(rgb.g).toBe(threeColor.g)
      expect(rgb.b).toBe(threeColor.b)
    })
  })

  describe('isAlive', () => {
    it('should return true for new particle', () => {
      expect(particle.isAlive()).toBe(true)
    })

    it('should return false for dead particle', () => {
      particle.kill()
      expect(particle.isAlive()).toBe(false)
    })

    it('should return false after lifespan exceeded', () => {
      particle.update(PARTICLE_LIFESPAN + 1)
      expect(particle.isAlive()).toBe(false)
    })
  })

  describe('getDistanceFromOrigin', () => {
    it('should return 0 for particle at origin', () => {
      expect(particle.getDistanceFromOrigin()).toBe(0)
    })

    it('should calculate correct distance', () => {
      const p = new Particle({
        position: new THREE.Vector3(3, 4, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        color: { h: 0, s: 50, l: 50 }
      })

      expect(p.getDistanceFromOrigin()).toBe(5) // 3-4-5 triangle
    })

    it('should update as particle moves', () => {
      const initialDistance = particle.getDistanceFromOrigin()
      
      particle.update(1.0)
      
      const newDistance = particle.getDistanceFromOrigin()
      expect(newDistance).not.toBe(initialDistance)
    })
  })

  describe('clone', () => {
    it('should create independent copy', () => {
      const clone = particle.clone()

      expect(clone.id).not.toBe(particle.id)
      expect(clone.position).not.toBe(particle.position)
      expect(clone.velocity).not.toBe(particle.velocity)
    })

    it('should have same values', () => {
      const clone = particle.clone()

      expect(clone.position.x).toBe(particle.position.x)
      expect(clone.velocity.x).toBe(particle.velocity.x)
      expect(clone.color.h).toBe(particle.color.h)
      expect(clone.size).toBe(particle.size)
      expect(clone.lifespan).toBe(particle.lifespan)
    })

    it('should not share state with original', () => {
      const clone = particle.clone()

      particle.update(1.0)
      clone.update(0.5)

      expect(clone.age).not.toBe(particle.age)
    })
  })

  describe('toJSON', () => {
    it('should return plain object', () => {
      const json = particle.toJSON()

      expect(typeof json).toBe('object')
      expect(json.id).toBe(particle.id)
      expect(json.age).toBe(particle.age)
      expect(json.isDead).toBe(particle.isDead)
    })

    it('should include position data', () => {
      const json = particle.toJSON()

      expect(json.position.x).toBe(particle.position.x)
      expect(json.position.y).toBe(particle.position.y)
      expect(json.position.z).toBe(particle.position.z)
    })

    it('should include velocity data', () => {
      const json = particle.toJSON()

      expect(json.velocity.x).toBe(particle.velocity.x)
      expect(json.velocity.y).toBe(particle.velocity.y)
      expect(json.velocity.z).toBe(particle.velocity.z)
    })

    it('should include color data', () => {
      const json = particle.toJSON()

      expect(json.color.h).toBe(particle.color.h)
      expect(json.color.s).toBe(particle.color.s)
      expect(json.color.l).toBe(particle.color.l)
    })
  })

  describe('lifecycle integration', () => {
    it('should follow complete lifecycle', () => {
      // Birth
      expect(particle.isAlive()).toBe(true)
      expect(particle.age).toBe(0)
      expect(particle.opacity).toBe(1.0)

      // Youth (25% of life)
      particle.update(PARTICLE_LIFESPAN * 0.25)
      expect(particle.isAlive()).toBe(true)
      expect(particle.opacity).toBeCloseTo(0.75, 1)

      // Middle age (50% of life)
      particle.update(PARTICLE_LIFESPAN * 0.25)
      expect(particle.isAlive()).toBe(true)
      expect(particle.opacity).toBeCloseTo(0.5, 1)

      // Old age (75% of life)
      particle.update(PARTICLE_LIFESPAN * 0.25)
      expect(particle.isAlive()).toBe(true)
      expect(particle.opacity).toBeCloseTo(0.25, 1)

      // Death
      particle.update(PARTICLE_LIFESPAN * 0.25)
      expect(particle.isAlive()).toBe(false)
      expect(particle.opacity).toBe(0)
    })

    it('should move and fade simultaneously', () => {
      const initialPos = particle.position.clone()
      const initialOpacity = particle.opacity

      particle.update(PARTICLE_LIFESPAN / 2)

      expect(particle.position.distanceTo(initialPos)).toBeGreaterThan(0)
      expect(particle.opacity).toBeLessThan(initialOpacity)
    })
  })
})
