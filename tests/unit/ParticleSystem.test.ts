import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ParticleSystem } from '../../src/core/visual/ParticleSystem'
import { MAX_PARTICLES, PARTICLES_PER_NOTE } from '../../src/utils/constants'

describe('T13: Particle System', () => {
  let system: ParticleSystem

  beforeEach(() => {
    system = new ParticleSystem(100) // Use smaller max for testing
  })

  describe('constructor', () => {
    it('should create empty system', () => {
      expect(system.getCount()).toBe(0)
      expect(system.isFull()).toBe(false)
    })

    it('should use default max particles', () => {
      const defaultSystem = new ParticleSystem()
      const stats = defaultSystem.getStats()
      expect(stats.max).toBe(MAX_PARTICLES)
    })

    it('should accept custom max particles', () => {
      const customSystem = new ParticleSystem(500)
      const stats = customSystem.getStats()
      expect(stats.max).toBe(500)
    })
  })

  describe('emit', () => {
    it('should emit particles', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 }
      })

      expect(system.getCount()).toBeGreaterThan(0)
    })

    it('should emit default count of particles', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 }
      })

      expect(system.getCount()).toBe(PARTICLES_PER_NOTE)
    })

    it('should emit custom count', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 10
      })

      expect(system.getCount()).toBe(10)
    })

    it('should not exceed max particles', () => {
      const smallSystem = new ParticleSystem(5)

      smallSystem.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 10 // Request more than max
      })

      expect(smallSystem.getCount()).toBe(5) // Capped at max
    })

    it('should emit particles with correct color', () => {
      const redColor = { h: 0, s: 100, l: 50 }
      system.emit({ color: redColor })

      const particles = system.getParticles()
      expect(particles[0].color.h).toBe(0)
      expect(particles[0].color.s).toBe(100)
      expect(particles[0].color.l).toBe(50)
    })

    it('should emit particles with random positions', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 3
      })

      const particles = system.getParticles()
      const positions = particles.map(p => ({ x: p.position.x, y: p.position.y, z: p.position.z }))

      // Check that not all positions are identical
      const allSame = positions.every(p => 
        p.x === positions[0].x && p.y === positions[0].y && p.z === positions[0].z
      )
      expect(allSame).toBe(false)
    })

    it('should emit particles with random velocities', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 3
      })

      const particles = system.getParticles()
      const velocities = particles.map(p => ({ x: p.velocity.x, y: p.velocity.y, z: p.velocity.z }))

      // Check that not all velocities are identical
      const allSame = velocities.every(v => 
        v.x === velocities[0].x && v.y === velocities[0].y && v.z === velocities[0].z
      )
      expect(allSame).toBe(false)
    })

    it('should use custom spread', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        spread: 10.0
      })

      const particles = system.getParticles()
      // Particles should be within spread radius
      particles.forEach(particle => {
        const distance = Math.sqrt(
          particle.position.x ** 2 + 
          particle.position.z ** 2
        )
        expect(distance).toBeLessThanOrEqual(10.0)
      })
    })

    it('should use custom speed', () => {
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        speed: 2.0
      })

      const particles = system.getParticles()
      // Velocities should be affected by speed
      particles.forEach(particle => {
        const speed = particle.velocity.length()
        expect(speed).toBeGreaterThan(0)
      })
    })
  })

  describe('update', () => {
    it('should age particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const particlesBefore = system.getParticles()
      const ageBefore = particlesBefore[0].age

      system.update(0.1)

      const particlesAfter = system.getParticles()
      expect(particlesAfter[0].age).toBeGreaterThan(ageBefore)
    })

    it('should move particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const particlesBefore = system.getParticles()
      const posBefore = particlesBefore[0].position.clone()

      system.update(0.1)

      const particlesAfter = system.getParticles()
      const posAfter = particlesAfter[0].position

      expect(posAfter.distanceTo(posBefore)).toBeGreaterThan(0)
    })

    it('should remove dead particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const initialCount = system.getCount()

      // Update with large deltaTime to kill particles
      system.update(10.0)

      expect(system.getCount()).toBeLessThan(initialCount)
    })

    it('should handle deltaTime of 0', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const countBefore = system.getCount()

      system.update(0)

      expect(system.getCount()).toBe(countBefore)
    })

    it('should auto-calculate deltaTime if not provided', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const particlesBefore = system.getParticles()
      const ageBefore = particlesBefore[0].age

      // Wait a bit
      setTimeout(() => {
        system.update() // No deltaTime provided

        const particlesAfter = system.getParticles()
        expect(particlesAfter[0].age).toBeGreaterThan(ageBefore)
      }, 100)
    })
  })

  describe('getParticles', () => {
    it('should return empty array for new system', () => {
      const particles = system.getParticles()
      expect(particles).toHaveLength(0)
    })

    it('should return all active particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 5 })
      const particles = system.getParticles()
      expect(particles).toHaveLength(5)
    })

    it('should return copy (not reference)', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      
      const particles1 = system.getParticles()
      const particles2 = system.getParticles()

      expect(particles1).not.toBe(particles2)
      expect(particles1).toHaveLength(particles2.length)
    })
  })

  describe('getCount', () => {
    it('should return 0 for empty system', () => {
      expect(system.getCount()).toBe(0)
    })

    it('should return correct count', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 7 })
      expect(system.getCount()).toBe(7)
    })

    it('should update after particle death', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const countBefore = system.getCount()

      system.update(10.0) // Kill all particles

      expect(system.getCount()).toBeLessThan(countBefore)
    })
  })

  describe('isFull', () => {
    it('should return false for empty system', () => {
      expect(system.isFull()).toBe(false)
    })

    it('should return true when at max capacity', () => {
      const smallSystem = new ParticleSystem(10)
      
      smallSystem.emit({ color: { h: 0, s: 80, l: 50 }, count: 10 })
      
      expect(smallSystem.isFull()).toBe(true)
    })

    it('should return false when not full', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 5 })
      expect(system.isFull()).toBe(false)
    })
  })

  describe('getAvailableCapacity', () => {
    it('should return max for empty system', () => {
      expect(system.getAvailableCapacity()).toBe(100)
    })

    it('should decrease as particles added', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 20 })
      expect(system.getAvailableCapacity()).toBe(80)
    })

    it('should return 0 when full', () => {
      const smallSystem = new ParticleSystem(10)
      smallSystem.emit({ color: { h: 0, s: 80, l: 50 }, count: 10 })
      expect(smallSystem.getAvailableCapacity()).toBe(0)
    })
  })

  describe('clear', () => {
    it('should remove all particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      expect(system.getCount()).toBeGreaterThan(0)

      system.clear()

      expect(system.getCount()).toBe(0)
    })

    it('should allow emitting after clear', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      system.clear()

      system.emit({ color: { h: 120, s: 70, l: 60 } })

      expect(system.getCount()).toBeGreaterThan(0)
    })

    it('should handle empty system', () => {
      system.clear() // Clear empty system
      expect(system.getCount()).toBe(0)
    })
  })

  describe('getStats', () => {
    it('should return complete statistics', () => {
      const stats = system.getStats()

      expect(stats).toHaveProperty('active')
      expect(stats).toHaveProperty('pooled')
      expect(stats).toHaveProperty('max')
      expect(stats).toHaveProperty('isFull')
      expect(stats).toHaveProperty('capacity')
    })

    it('should show correct active count', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 15 })
      const stats = system.getStats()
      expect(stats.active).toBe(15)
    })

    it('should track pooled particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      system.update(10.0) // Kill particles, return to pool

      const stats = system.getStats()
      expect(stats.pooled).toBeGreaterThan(0)
    })

    it('should show full status', () => {
      const smallSystem = new ParticleSystem(5)
      smallSystem.emit({ color: { h: 0, s: 80, l: 50 }, count: 5 })

      const stats = smallSystem.getStats()
      expect(stats.isFull).toBe(true)
    })
  })

  describe('getBufferGeometryData', () => {
    it('should return geometry data', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 3 })

      const data = system.getBufferGeometryData()

      expect(data).toHaveProperty('positions')
      expect(data).toHaveProperty('colors')
      expect(data).toHaveProperty('opacities')
      expect(data).toHaveProperty('count')
    })

    it('should return correct count', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 5 })

      const data = system.getBufferGeometryData()

      expect(data.count).toBe(5)
    })

    it('should have correct array lengths', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 10 })

      const data = system.getBufferGeometryData()

      expect(data.positions.length).toBe(10 * 3) // x,y,z per particle
      expect(data.colors.length).toBe(10 * 3)     // r,g,b per particle
      expect(data.opacities.length).toBe(10)      // 1 per particle
    })

    it('should use Float32Array for GPU efficiency', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })

      const data = system.getBufferGeometryData()

      expect(data.positions).toBeInstanceOf(Float32Array)
      expect(data.colors).toBeInstanceOf(Float32Array)
      expect(data.opacities).toBeInstanceOf(Float32Array)
    })

    it('should include particle positions', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 1 })
      const particles = system.getParticles()

      const data = system.getBufferGeometryData()

      expect(data.positions[0]).toBe(particles[0].position.x)
      expect(data.positions[1]).toBe(particles[0].position.y)
      expect(data.positions[2]).toBe(particles[0].position.z)
    })

    it('should include particle colors', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 1 })

      const data = system.getBufferGeometryData()

      expect(data.colors[0]).toBeGreaterThanOrEqual(0)
      expect(data.colors[0]).toBeLessThanOrEqual(1)
    })

    it('should include particle opacities', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 }, count: 1 })

      const data = system.getBufferGeometryData()

      expect(data.opacities[0]).toBe(1.0) // New particle
    })
  })

  describe('object pooling', () => {
    it('should reuse dead particles', () => {
      // Emit and kill particles
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      system.update(10.0) // Kill all

      const statsBefore = system.getStats()
      expect(statsBefore.pooled).toBeGreaterThan(0)

      // Emit again
      system.emit({ color: { h: 120, s: 70, l: 60 } })

      const statsAfter = system.getStats()
      expect(statsAfter.pooled).toBeLessThan(statsBefore.pooled)
    })

    it('should reduce garbage collection', () => {
      // Emit and kill multiple times
      for (let i = 0; i < 10; i++) {
        system.emit({ color: { h: 0, s: 80, l: 50 } })
        system.update(10.0)
      }

      // Pool should have grown
      const stats = system.getStats()
      expect(stats.pooled).toBeGreaterThan(0)
    })
  })

  describe('dispose', () => {
    it('should clear all particles', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      system.dispose()

      expect(system.getCount()).toBe(0)
    })

    it('should clear pool', () => {
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      system.update(10.0) // Create pool
      system.dispose()

      const stats = system.getStats()
      expect(stats.pooled).toBe(0)
    })

    it('should handle multiple dispose calls', () => {
      system.dispose()
      system.dispose()
      expect(system.getCount()).toBe(0)
    })
  })

  describe('integration scenarios', () => {
    it('should handle continuous emission', () => {
      // Emit multiple times
      for (let i = 0; i < 5; i++) {
        system.emit({ color: { h: i * 60, s: 80, l: 50 } })
      }

      expect(system.getCount()).toBeGreaterThan(0)
    })

    it('should handle emission and aging cycle', () => {
      // Emit
      system.emit({ color: { h: 0, s: 80, l: 50 } })
      const countAfterEmit = system.getCount()

      // Age a bit
      system.update(1.0)
      const countAfterAging = system.getCount()

      // Should have same or fewer particles (some might have died)
      expect(countAfterAging).toBeLessThanOrEqual(countAfterEmit)
    })

    it('should maintain performance with many particles', () => {
      const largeSystem = new ParticleSystem(1000)

      // Emit to capacity
      largeSystem.emit({ color: { h: 0, s: 80, l: 50 }, count: 1000 })

      // Should handle update efficiently
      const startTime = Date.now()
      largeSystem.update(0.016) // ~60fps
      const endTime = Date.now()

      // Should complete in reasonable time (<50ms for 1000 particles)
      expect(endTime - startTime).toBeLessThan(50)

      largeSystem.dispose()
    })

    it('should handle rapid emission cycles', () => {
      for (let i = 0; i < 20; i++) {
        system.emit({ color: { h: 0, s: 80, l: 50 }, count: 5 })
        system.update(0.1)
      }

      // Should maintain reasonable count
      expect(system.getCount()).toBeLessThanOrEqual(100)
    })
  })
})
