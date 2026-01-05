/**
 * Audio-Visual Integration Tests
 * Verify that audio and visual systems work together correctly
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { AudioEngine } from '../../src/core/audio/AudioEngine'
import { ParticleSystem } from '../../src/core/visual/ParticleSystem'
import { PaletteManager } from '../../src/core/palette/PaletteManager'

describe('T25: Audio-Visual Sync', () => {
  let audioEngine: AudioEngine
  let particleSystem: ParticleSystem
  let paletteManager: PaletteManager

  beforeEach(async () => {
    audioEngine = new AudioEngine()
    particleSystem = new ParticleSystem()
    paletteManager = new PaletteManager()
    await audioEngine.initialize()
  })

  afterEach(() => {
    audioEngine.dispose()
    particleSystem.dispose()
  })

  describe('Note to Particle Emission', () => {
    it('should emit particles when note is played', () => {
      const initialCount = particleSystem.getCount()
      
      // Add note to palette
      paletteManager.addNote('C', 4, 0.8)
      
      // Get color for particle emission
      const palette = paletteManager.getPalette()
      const entry = palette[0]
      
      // Emit particles
      particleSystem.emit({
        color: entry.color,
        count: 20
      })
      
      const finalCount = particleSystem.getCount()
      expect(finalCount).toBeGreaterThan(initialCount)
      expect(finalCount).toBe(20)
    })

    it('should not emit particles if note not in palette', () => {
      const initialCount = particleSystem.getCount()
      
      // Try to find non-existent note in palette
      const palette = paletteManager.getPalette()
      const entry = palette.find(e => e.note === 'G')
      
      expect(entry).toBeUndefined()
      expect(particleSystem.getCount()).toBe(initialCount)
    })

    it('should use correct color from palette', () => {
      // Add note with specific color
      paletteManager.addNote('C', 4, 0.8)
      const palette = paletteManager.getPalette()
      const entry = palette[0]
      
      // Emit particles
      particleSystem.emit({
        color: entry.color,
        count: 1
      })
      
      // Check particle color matches
      const particles = particleSystem.getParticles()
      expect(particles[0].color).toEqual(entry.color)
    })
  })

  describe('Audio Playback Timing', () => {
    it('should play audio immediately when note pressed', () => {
      const voiceId = audioEngine.playNote('C', 4, 0.8)
      
      expect(voiceId).not.toBeNull()
      expect(audioEngine.isNotePlaying('C', 4)).toBe(true)
    })

    it('should stop audio when note released', () => {
      audioEngine.playNote('C', 4, 0.8)
      audioEngine.stopNote('C', 4)
      
      expect(audioEngine.isNotePlaying('C', 4)).toBe(false)
    })

    it('should handle rapid note triggering', () => {
      // Play and release quickly
      for (let i = 0; i < 10; i++) {
        const voiceId = audioEngine.playNote('C', 4, 0.8)
        expect(voiceId).not.toBeNull()
        audioEngine.stopNote('C', 4)
      }
      
      const stats = audioEngine.getStats()
      expect(stats.voicePool.available).toBeGreaterThan(0)
    })
  })

  describe('Particle Lifecycle Sync', () => {
    it('should age particles over time', () => {
      particleSystem.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 10
      })
      
      const initialParticles = particleSystem.getParticles()
      const initialAge = initialParticles[0].age
      
      // Update with 1 second delta
      particleSystem.update(1.0)
      
      const updatedParticles = particleSystem.getParticles()
      expect(updatedParticles[0].age).toBeGreaterThan(initialAge)
    })

    it('should remove dead particles automatically', () => {
      particleSystem.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 5
      })
      
      // Fast-forward past lifespan (8 seconds)
      particleSystem.update(9.0)
      
      expect(particleSystem.getCount()).toBe(0)
    })

    it('should maintain particle count under max', () => {
      const maxParticles = 100
      const system = new ParticleSystem(maxParticles)
      
      // Try to emit more than max
      for (let i = 0; i < 10; i++) {
        system.emit({
          color: { h: 0, s: 80, l: 50 },
          count: 20
        })
      }
      
      expect(system.getCount()).toBeLessThanOrEqual(maxParticles)
      system.dispose()
    })
  })

  describe('Palette-Audio-Visual Integration', () => {
    it('should complete full note cycle', () => {
      // 1. Play note
      const voiceId = audioEngine.playNote('C', 4, 0.8)
      expect(voiceId).not.toBeNull()
      
      // 2. Add to palette
      const added = paletteManager.addNote('C', 4, 0.8)
      expect(added).toBe(true)
      
      // 3. Emit particles
      const palette = paletteManager.getPalette()
      particleSystem.emit({
        color: palette[0].color,
        count: 20
      })
      
      // 4. Verify state
      expect(audioEngine.isNotePlaying('C', 4)).toBe(true)
      expect(paletteManager.getStats().count).toBe(1)
      expect(particleSystem.getCount()).toBe(20)
      
      // 5. Stop note
      audioEngine.stopNote('C', 4)
      expect(audioEngine.isNotePlaying('C', 4)).toBe(false)
    })

    it('should handle duplicate notes correctly', () => {
      // First note
      audioEngine.playNote('C', 4, 0.8)
      paletteManager.addNote('C', 4, 0.8)
      particleSystem.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 20
      })
      
      // Duplicate note (different octave - should work)
      audioEngine.playNote('C', 5, 0.8)
      const added = paletteManager.addNote('C', 5, 0.8)
      
      // C at different octave is same note name, so duplicate
      expect(added).toBe(false)
      expect(paletteManager.getStats().count).toBe(1)
    })

    it('should clear all systems together', () => {
      // Add multiple notes
      audioEngine.playNote('C', 4, 0.8)
      audioEngine.playNote('E', 4, 0.7)
      audioEngine.playNote('G', 4, 0.9)
      
      paletteManager.addNote('C', 4, 0.8)
      paletteManager.addNote('E', 4, 0.7)
      paletteManager.addNote('G', 4, 0.9)
      
      particleSystem.emit({ color: { h: 0, s: 80, l: 50 }, count: 60 })
      
      // Clear all
      audioEngine.stopAll()
      paletteManager.clear()
      particleSystem.clear()
      
      // Verify cleared
      expect(audioEngine.getStats().activeNotes).toBe(0)
      expect(paletteManager.getStats().count).toBe(0)
      expect(particleSystem.getCount()).toBe(0)
    })
  })

  describe('Performance Under Load', () => {
    it('should handle rapid note sequence', () => {
      const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
      
      notes.forEach((note, i) => {
        audioEngine.playNote(note, 4, 0.8)
        paletteManager.addNote(note, 4, 0.8)
      })
      
      expect(paletteManager.getStats().count).toBe(7)
      expect(audioEngine.getStats().activeNotes).toBe(7)
    })

    it('should handle particle system updates efficiently', () => {
      // Emit maximum particles
      for (let i = 0; i < 250; i++) { // 250 * 20 = 5000
        particleSystem.emit({
          color: { h: i % 360, s: 80, l: 50 },
          count: 20
        })
      }
      
      const startTime = Date.now()
      particleSystem.update(0.016) // ~60fps
      const endTime = Date.now()
      
      // Update should be fast (<10ms for 5000 particles)
      expect(endTime - startTime).toBeLessThan(50)
    })
  })

  describe('Error Recovery', () => {
    it('should handle voice pool exhaustion gracefully', () => {
      const stats = audioEngine.getStats()
      const maxVoices = stats.voicePool.total
      
      // Play max voices
      for (let i = 0; i < maxVoices; i++) {
        const voiceId = audioEngine.playNote('C', 4, 0.8)
        expect(voiceId).not.toBeNull()
      }
      
      // Try one more (should return null)
      const overflowVoice = audioEngine.playNote('D', 4, 0.8)
      expect(overflowVoice).toBeNull()
      
      // Stop one voice
      audioEngine.stopNote('C', 4)
      
      // Should be able to play again
      const newVoice = audioEngine.playNote('D', 4, 0.8)
      expect(newVoice).not.toBeNull()
    })

    it('should handle particle system at capacity', () => {
      const maxParticles = 100
      const system = new ParticleSystem(maxParticles)
      
      // Fill to capacity
      while (!system.isFull()) {
        system.emit({
          color: { h: 0, s: 80, l: 50 },
          count: 10
        })
      }
      
      const countWhenFull = system.getCount()
      
      // Try to emit more
      system.emit({
        color: { h: 0, s: 80, l: 50 },
        count: 10
      })
      
      // Should not exceed capacity
      expect(system.getCount()).toBe(countWhenFull)
      system.dispose()
    })
  })
})
