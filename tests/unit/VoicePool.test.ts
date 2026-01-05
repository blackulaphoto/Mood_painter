import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { VoicePool } from '../../src/core/audio/VoicePool'
import { POLYPHONY_VOICES } from '../../src/utils/constants'

describe('T9: Voice Pool', () => {
  let pool: VoicePool

  beforeEach(() => {
    pool = new VoicePool(3) // Use small pool for testing
  })

  afterEach(() => {
    pool.dispose()
  })

  describe('constructor', () => {
    it('should create pool with default voice count', () => {
      const defaultPool = new VoicePool()
      expect(defaultPool.getTotalCount()).toBe(POLYPHONY_VOICES)
      defaultPool.dispose()
    })

    it('should create pool with custom voice count', () => {
      const customPool = new VoicePool(5)
      expect(customPool.getTotalCount()).toBe(5)
      customPool.dispose()
    })

    it('should initialize all voices as available', () => {
      expect(pool.getAvailableCount()).toBe(3)
      expect(pool.getInUseCount()).toBe(0)
      expect(pool.isExhausted()).toBe(false)
    })
  })

  describe('allocate', () => {
    it('should allocate available voice', () => {
      const voice = pool.allocate()
      
      expect(voice).not.toBeNull()
      expect(voice!.id).toBeTruthy()
      expect(voice!.inUse).toBe(true)
      expect(voice!.synth).toBeDefined()
    })

    it('should reduce available count when allocating', () => {
      expect(pool.getAvailableCount()).toBe(3)
      
      pool.allocate()
      expect(pool.getAvailableCount()).toBe(2)
      expect(pool.getInUseCount()).toBe(1)
    })

    it('should allocate multiple voices', () => {
      const voice1 = pool.allocate()
      const voice2 = pool.allocate()
      const voice3 = pool.allocate()
      
      expect(voice1).not.toBeNull()
      expect(voice2).not.toBeNull()
      expect(voice3).not.toBeNull()
      expect(voice1!.id).not.toBe(voice2!.id)
      expect(voice2!.id).not.toBe(voice3!.id)
    })

    it('should return null when pool exhausted', () => {
      // Allocate all 3 voices
      pool.allocate()
      pool.allocate()
      pool.allocate()
      
      // Try to allocate 4th voice
      const voice4 = pool.allocate()
      expect(voice4).toBeNull()
      expect(pool.isExhausted()).toBe(true)
    })
  })

  describe('release', () => {
    it('should release voice back to pool', () => {
      const voice = pool.allocate()
      expect(pool.getAvailableCount()).toBe(2)
      
      const released = pool.release(voice!.id)
      expect(released).toBe(true)
      expect(pool.getAvailableCount()).toBe(3)
    })

    it('should return false when releasing non-existent voice', () => {
      const released = pool.release('invalid-id')
      expect(released).toBe(false)
    })

    it('should allow re-allocation after release', () => {
      const voice1 = pool.allocate()
      pool.release(voice1!.id)
      
      const voice2 = pool.allocate()
      expect(voice2).not.toBeNull()
      expect(voice2!.id).toBe(voice1!.id) // Should reuse same voice
    })

    it('should clear active notes on release', () => {
      const voice = pool.allocate()
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'E4')
      
      pool.release(voice!.id)
      
      const reused = pool.getVoice(voice!.id)
      expect(reused!.activeNotes.size).toBe(0)
    })
  })

  describe('releaseAll', () => {
    it('should release all voices', () => {
      pool.allocate()
      pool.allocate()
      pool.allocate()
      
      expect(pool.getInUseCount()).toBe(3)
      
      pool.releaseAll()
      
      expect(pool.getInUseCount()).toBe(0)
      expect(pool.getAvailableCount()).toBe(3)
    })

    it('should clear all active notes', () => {
      const voice1 = pool.allocate()
      const voice2 = pool.allocate()
      
      pool.addNoteToVoice(voice1!.id, 'C4')
      pool.addNoteToVoice(voice2!.id, 'G4')
      
      pool.releaseAll()
      
      pool.voices.forEach(voice => {
        expect(voice.activeNotes.size).toBe(0)
      })
    })
  })

  describe('getVoice', () => {
    it('should retrieve voice by ID', () => {
      const allocated = pool.allocate()
      const retrieved = pool.getVoice(allocated!.id)
      
      expect(retrieved).not.toBeNull()
      expect(retrieved!.id).toBe(allocated!.id)
    })

    it('should return null for non-existent ID', () => {
      const voice = pool.getVoice('invalid-id')
      expect(voice).toBeNull()
    })
  })

  describe('note tracking', () => {
    it('should track active notes per voice', () => {
      const voice = pool.allocate()
      
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'E4')
      pool.addNoteToVoice(voice!.id, 'G4')
      
      expect(voice!.activeNotes.size).toBe(3)
      expect(voice!.activeNotes.has('C4')).toBe(true)
      expect(voice!.activeNotes.has('E4')).toBe(true)
      expect(voice!.activeNotes.has('G4')).toBe(true)
    })

    it('should remove note from voice', () => {
      const voice = pool.allocate()
      
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'E4')
      
      pool.removeNoteFromVoice(voice!.id, 'C4')
      
      expect(voice!.activeNotes.size).toBe(1)
      expect(voice!.activeNotes.has('C4')).toBe(false)
      expect(voice!.activeNotes.has('E4')).toBe(true)
    })

    it('should auto-release voice when all notes removed', () => {
      const voice = pool.allocate()
      
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'E4')
      
      expect(pool.getInUseCount()).toBe(1)
      
      pool.removeNoteFromVoice(voice!.id, 'C4')
      expect(pool.getInUseCount()).toBe(1) // Still has E4
      
      pool.removeNoteFromVoice(voice!.id, 'E4')
      expect(pool.getInUseCount()).toBe(0) // Auto-released
    })

    it('should not duplicate notes', () => {
      const voice = pool.allocate()
      
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'C4')
      pool.addNoteToVoice(voice!.id, 'C4')
      
      expect(voice!.activeNotes.size).toBe(1) // Set prevents duplicates
    })
  })

  describe('getStats', () => {
    it('should return correct stats for empty pool', () => {
      const stats = pool.getStats()
      
      expect(stats.total).toBe(3)
      expect(stats.available).toBe(3)
      expect(stats.inUse).toBe(0)
      expect(stats.exhausted).toBe(false)
    })

    it('should return correct stats for partially used pool', () => {
      pool.allocate()
      pool.allocate()
      
      const stats = pool.getStats()
      
      expect(stats.total).toBe(3)
      expect(stats.available).toBe(1)
      expect(stats.inUse).toBe(2)
      expect(stats.exhausted).toBe(false)
    })

    it('should return correct stats for exhausted pool', () => {
      pool.allocate()
      pool.allocate()
      pool.allocate()
      
      const stats = pool.getStats()
      
      expect(stats.total).toBe(3)
      expect(stats.available).toBe(0)
      expect(stats.inUse).toBe(3)
      expect(stats.exhausted).toBe(true)
    })
  })

  describe('stress test', () => {
    it('should handle rapid allocate/release cycles', () => {
      for (let i = 0; i < 100; i++) {
        const voice = pool.allocate()
        if (voice) {
          pool.release(voice.id)
        }
      }
      
      expect(pool.getAvailableCount()).toBe(3)
      expect(pool.getInUseCount()).toBe(0)
    })

    it('should maintain integrity with random operations', () => {
      const allocated: string[] = []
      
      // Random allocate/release operations
      for (let i = 0; i < 50; i++) {
        if (Math.random() > 0.5 && allocated.length < 3) {
          // Allocate
          const voice = pool.allocate()
          if (voice) {
            allocated.push(voice.id)
          }
        } else if (allocated.length > 0) {
          // Release random voice
          const idx = Math.floor(Math.random() * allocated.length)
          const voiceId = allocated[idx]
          pool.release(voiceId)
          allocated.splice(idx, 1)
        }
      }
      
      // Should always maintain total count
      expect(pool.getAvailableCount() + pool.getInUseCount()).toBe(3)
    })

    it('should never allocate more than max voices', () => {
      const allocated = []
      
      // Try to allocate 100 voices (but only 3 available)
      for (let i = 0; i < 100; i++) {
        const voice = pool.allocate()
        if (voice) {
          allocated.push(voice)
        }
      }
      
      expect(allocated.length).toBe(3)
      expect(pool.isExhausted()).toBe(true)
    })
  })

  describe('edge cases', () => {
    it('should handle releasing already-released voice', () => {
      const voice = pool.allocate()
      pool.release(voice!.id)
      
      const released = pool.release(voice!.id)
      expect(released).toBe(true) // Still returns true
      expect(pool.getAvailableCount()).toBe(3)
    })

    it('should handle removing non-existent note', () => {
      const voice = pool.allocate()
      
      // Should not throw
      pool.removeNoteFromVoice(voice!.id, 'NonExistentNote')
      expect(voice!.activeNotes.size).toBe(0)
    })

    it('should handle operations on disposed pool', () => {
      pool.dispose()
      
      const voice = pool.allocate()
      expect(voice).toBeNull()
      expect(pool.getTotalCount()).toBe(3) // Count remains
      expect(pool.getAvailableCount()).toBe(0) // But no voices available
    })
  })
})
