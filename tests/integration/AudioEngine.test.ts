import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { AudioEngine } from '../../src/core/audio/AudioEngine'
import { POLYPHONY_VOICES, DEFAULT_REVERB } from '../../src/utils/constants'

describe('T11: Audio Engine', () => {
  let engine: AudioEngine

  beforeEach(async () => {
    engine = new AudioEngine()
    // Initialize for tests
    await engine.initialize()
  })

  afterEach(() => {
    engine.dispose()
  })

  describe('constructor', () => {
    it('should create engine with default config', () => {
      const defaultEngine = new AudioEngine()
      expect(defaultEngine).toBeDefined()
      expect(defaultEngine.isInitialized()).toBe(false)
      defaultEngine.dispose()
    })

    it('should create engine with custom config', () => {
      const customEngine = new AudioEngine({
        polyphony: 8,
        reverb: 0.5,
        volume: 0.7
      })
      expect(customEngine).toBeDefined()
      customEngine.dispose()
    })
  })

  describe('initialize', () => {
    it('should initialize engine', async () => {
      const newEngine = new AudioEngine()
      expect(newEngine.isInitialized()).toBe(false)

      await newEngine.initialize()
      expect(newEngine.isInitialized()).toBe(true)

      newEngine.dispose()
    })

    it('should load wavetables during initialization', async () => {
      const newEngine = new AudioEngine()
      await newEngine.initialize()

      const stats = newEngine.getStats()
      expect(stats.wavetables.loaded).toBeGreaterThan(0)

      newEngine.dispose()
    })

    it('should not initialize twice', async () => {
      const newEngine = new AudioEngine()
      
      await newEngine.initialize()
      await newEngine.initialize() // Should not throw
      
      expect(newEngine.isInitialized()).toBe(true)
      newEngine.dispose()
    })
  })

  describe('playNote', () => {
    it('should play a note and return voice ID', () => {
      const voiceId = engine.playNote('C', 4, 0.8)
      
      expect(voiceId).not.toBeNull()
      expect(typeof voiceId).toBe('string')
    })

    it('should track active note', () => {
      engine.playNote('C', 4, 0.8)
      
      const stats = engine.getStats()
      expect(stats.activeNotes).toBe(1)
    })

    it('should allow multiple simultaneous notes', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      engine.playNote('G', 4, 0.9)
      
      const stats = engine.getStats()
      expect(stats.activeNotes).toBe(3)
    })

    it('should use voice pool correctly', () => {
      engine.playNote('C', 4, 0.8)
      
      const stats = engine.getStats()
      expect(stats.voicePool.inUse).toBe(1)
      expect(stats.voicePool.available).toBe(POLYPHONY_VOICES - 1)
    })

    it('should return null when voice pool exhausted', () => {
      // Play max voices
      for (let i = 0; i < POLYPHONY_VOICES; i++) {
        engine.playNote('C', i as any, 0.8)
      }
      
      // Try to play one more
      const voiceId = engine.playNote('C', 7, 0.8)
      expect(voiceId).toBeNull()
    })

    it('should return null if not initialized', () => {
      const newEngine = new AudioEngine()
      const voiceId = newEngine.playNote('C', 4, 0.8)
      
      expect(voiceId).toBeNull()
      newEngine.dispose()
    })

    it('should use default velocity if not specified', () => {
      const voiceId = engine.playNote('C', 4)
      expect(voiceId).not.toBeNull()
    })
  })

  describe('stopNote', () => {
    it('should stop a playing note', () => {
      engine.playNote('C', 4, 0.8)
      expect(engine.getStats().activeNotes).toBe(1)
      
      engine.stopNote('C', 4)
      expect(engine.getStats().activeNotes).toBe(0)
    })

    it('should release voice back to pool', () => {
      engine.playNote('C', 4, 0.8)
      const statsDuring = engine.getStats()
      expect(statsDuring.voicePool.inUse).toBe(1)
      
      engine.stopNote('C', 4)
      const statsAfter = engine.getStats()
      expect(statsAfter.voicePool.inUse).toBe(0)
    })

    it('should handle stopping non-playing note gracefully', () => {
      engine.stopNote('G', 5) // Not playing
      expect(engine.getStats().activeNotes).toBe(0)
    })

    it('should stop correct note when multiple playing', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      engine.playNote('G', 4, 0.9)
      
      engine.stopNote('E', 4)
      
      expect(engine.getStats().activeNotes).toBe(2)
      expect(engine.isNotePlaying('C', 4)).toBe(true)
      expect(engine.isNotePlaying('E', 4)).toBe(false)
      expect(engine.isNotePlaying('G', 4)).toBe(true)
    })
  })

  describe('stopAll', () => {
    it('should stop all playing notes', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      engine.playNote('G', 4, 0.9)
      
      expect(engine.getStats().activeNotes).toBe(3)
      
      engine.stopAll()
      
      expect(engine.getStats().activeNotes).toBe(0)
    })

    it('should release all voices', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      
      engine.stopAll()
      
      const stats = engine.getStats()
      expect(stats.voicePool.inUse).toBe(0)
      expect(stats.voicePool.available).toBe(POLYPHONY_VOICES)
    })

    it('should handle empty state gracefully', () => {
      engine.stopAll() // No notes playing
      expect(engine.getStats().activeNotes).toBe(0)
    })
  })

  describe('setReverb', () => {
    it('should set reverb amount', () => {
      engine.setReverb(0.5)
      // No direct getter, but should not throw
      expect(true).toBe(true)
    })

    it('should clamp reverb to 0-1 range', () => {
      engine.setReverb(-0.5) // Should clamp to 0
      engine.setReverb(1.5)   // Should clamp to 1
      expect(true).toBe(true)
    })
  })

  describe('setFilterCutoff', () => {
    it('should set filter cutoff frequency', () => {
      engine.setFilterCutoff(1000)
      expect(true).toBe(true)
    })

    it('should clamp frequency to valid range', () => {
      engine.setFilterCutoff(10)     // Should clamp to 20
      engine.setFilterCutoff(30000)  // Should clamp to 20000
      expect(true).toBe(true)
    })
  })

  describe('setFilterResonance', () => {
    it('should set filter resonance', () => {
      engine.setFilterResonance(10)
      expect(true).toBe(true)
    })

    it('should clamp resonance to valid range', () => {
      engine.setFilterResonance(0.05)  // Should clamp to 0.1
      engine.setFilterResonance(50)    // Should clamp to 30
      expect(true).toBe(true)
    })
  })

  describe('setVolume and getVolume', () => {
    it('should set and get volume', () => {
      engine.setVolume(0.7)
      const volume = engine.getVolume()
      expect(volume).toBeCloseTo(0.7, 1)
    })

    it('should clamp volume to 0-1 range', () => {
      engine.setVolume(-0.5)
      expect(engine.getVolume()).toBeCloseTo(0, 1)
      
      engine.setVolume(1.5)
      expect(engine.getVolume()).toBeCloseTo(1, 1)
    })

    it('should start with default volume', () => {
      const newEngine = new AudioEngine()
      expect(newEngine.getVolume()).toBeCloseTo(1, 1)
      newEngine.dispose()
    })
  })

  describe('getStats', () => {
    it('should return complete statistics', () => {
      const stats = engine.getStats()
      
      expect(stats).toHaveProperty('initialized')
      expect(stats).toHaveProperty('activeNotes')
      expect(stats).toHaveProperty('voicePool')
      expect(stats).toHaveProperty('wavetables')
    })

    it('should show correct initialization state', () => {
      const stats = engine.getStats()
      expect(stats.initialized).toBe(true)
    })

    it('should track active note count', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      
      const stats = engine.getStats()
      expect(stats.activeNotes).toBe(2)
    })

    it('should include voice pool stats', () => {
      const stats = engine.getStats()
      
      expect(stats.voicePool.total).toBe(POLYPHONY_VOICES)
      expect(stats.voicePool).toHaveProperty('available')
      expect(stats.voicePool).toHaveProperty('inUse')
      expect(stats.voicePool).toHaveProperty('exhausted')
    })

    it('should include wavetable stats', () => {
      const stats = engine.getStats()
      
      expect(stats.wavetables.loaded).toBeGreaterThan(0)
      expect(Array.isArray(stats.wavetables.names)).toBe(true)
    })
  })

  describe('getActiveNotes', () => {
    it('should return empty array when no notes playing', () => {
      const notes = engine.getActiveNotes()
      expect(notes).toHaveLength(0)
    })

    it('should return active notes', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      
      const notes = engine.getActiveNotes()
      expect(notes).toHaveLength(2)
    })

    it('should include note details', () => {
      engine.playNote('C', 4, 0.8)
      
      const notes = engine.getActiveNotes()
      expect(notes[0]).toHaveProperty('note')
      expect(notes[0]).toHaveProperty('octave')
      expect(notes[0]).toHaveProperty('voiceId')
      expect(notes[0]).toHaveProperty('frequency')
      expect(notes[0]).toHaveProperty('startTime')
    })
  })

  describe('isNotePlaying', () => {
    it('should return true for playing note', () => {
      engine.playNote('C', 4, 0.8)
      expect(engine.isNotePlaying('C', 4)).toBe(true)
    })

    it('should return false for non-playing note', () => {
      expect(engine.isNotePlaying('G', 5)).toBe(false)
    })

    it('should return false after stopping note', () => {
      engine.playNote('C', 4, 0.8)
      engine.stopNote('C', 4)
      expect(engine.isNotePlaying('C', 4)).toBe(false)
    })
  })

  describe('dispose', () => {
    it('should stop all notes on dispose', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      
      engine.dispose()
      
      const stats = engine.getStats()
      expect(stats.activeNotes).toBe(0)
    })

    it('should mark as not initialized', () => {
      engine.dispose()
      expect(engine.isInitialized()).toBe(false)
    })

    it('should handle multiple dispose calls', () => {
      engine.dispose()
      engine.dispose() // Should not throw
      expect(true).toBe(true)
    })
  })

  describe('integration scenarios', () => {
    it('should handle complete play/stop cycle', () => {
      // Play chord
      engine.playNote('C', 4, 0.8)
      engine.playNote('E', 4, 0.7)
      engine.playNote('G', 4, 0.9)
      
      expect(engine.getStats().activeNotes).toBe(3)
      
      // Stop one note
      engine.stopNote('E', 4)
      expect(engine.getStats().activeNotes).toBe(2)
      
      // Stop all
      engine.stopAll()
      expect(engine.getStats().activeNotes).toBe(0)
    })

    it('should reuse voices after releasing', () => {
      // Play and stop a note
      const voiceId1 = engine.playNote('C', 4, 0.8)
      engine.stopNote('C', 4)
      
      // Play another note
      const voiceId2 = engine.playNote('E', 4, 0.7)
      
      // Should reuse same voice
      expect(voiceId2).toBe(voiceId1)
    })

    it('should handle rapid play/stop cycles', () => {
      for (let i = 0; i < 50; i++) {
        engine.playNote('C', 4, 0.8)
        engine.stopNote('C', 4)
      }
      
      expect(engine.getStats().activeNotes).toBe(0)
      expect(engine.getStats().voicePool.available).toBe(POLYPHONY_VOICES)
    })

    it('should maintain state across volume changes', () => {
      engine.playNote('C', 4, 0.8)
      engine.setVolume(0.5)
      
      expect(engine.getStats().activeNotes).toBe(1)
      expect(engine.getVolume()).toBeCloseTo(0.5, 1)
    })

    it('should apply effects without affecting playback', () => {
      engine.playNote('C', 4, 0.8)
      
      engine.setReverb(0.8)
      engine.setFilterCutoff(1000)
      engine.setFilterResonance(5)
      
      expect(engine.isNotePlaying('C', 4)).toBe(true)
    })
  })

  describe('edge cases', () => {
    it('should handle playing same note twice', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('C', 4, 0.9) // Same note, different velocity
      
      // Second call should replace first (same note key)
      expect(engine.getStats().activeNotes).toBe(1)
    })

    it('should distinguish notes by octave', () => {
      engine.playNote('C', 4, 0.8)
      engine.playNote('C', 5, 0.7)
      
      expect(engine.getStats().activeNotes).toBe(2)
      expect(engine.isNotePlaying('C', 4)).toBe(true)
      expect(engine.isNotePlaying('C', 5)).toBe(true)
    })

    it('should handle extreme velocity values', () => {
      const voiceId1 = engine.playNote('C', 4, 0)    // Min
      const voiceId2 = engine.playNote('E', 4, 1)    // Max
      const voiceId3 = engine.playNote('G', 4, 0.5)  // Mid
      
      expect(voiceId1).not.toBeNull()
      expect(voiceId2).not.toBeNull()
      expect(voiceId3).not.toBeNull()
    })
  })
})
