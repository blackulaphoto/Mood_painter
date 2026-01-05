import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { PaletteManager } from '../../src/core/palette/PaletteManager'
import { clearAllPalettes } from '../../src/core/palette/storage'
import { MAX_PALETTE_SIZE } from '../../src/utils/constants'

describe('T7: Palette Manager', () => {
  let manager: PaletteManager

  beforeEach(() => {
    manager = new PaletteManager()
    clearAllPalettes() // Clear localStorage before each test
  })

  afterEach(() => {
    clearAllPalettes() // Cleanup after each test
  })

  describe('addNote', () => {
    it('should add unique note to palette', () => {
      const result = manager.addNote('C', 4, 0.8)
      
      expect(result).toBe(true)
      expect(manager.getCount()).toBe(1)
      expect(manager.hasNote('C')).toBe(true)
    })

    it('should reject duplicate note', () => {
      manager.addNote('C', 4, 0.8)
      const result = manager.addNote('C', 5, 0.6) // Different octave, same note name
      
      expect(result).toBe(false)
      expect(manager.getCount()).toBe(1)
    })

    it('should create palette entry with correct structure', () => {
      manager.addNote('C', 4, 0.8)
      
      const palette = manager.getPalette()
      expect(palette).toHaveLength(1)
      
      const entry = palette[0]
      expect(entry.note).toBe('C')
      expect(entry.octave).toBe(4)
      expect(entry.color).toHaveProperty('h')
      expect(entry.color).toHaveProperty('s')
      expect(entry.color).toHaveProperty('l')
    })

    it('should generate correct color for note', () => {
      manager.addNote('C', 4, 0.8)
      
      const entry = manager.getPalette()[0]
      expect(entry.color.h).toBe(0) // C = red = 0°
      expect(entry.color.s).toBeCloseTo(78, 0) // velocity 0.8 → ~78% saturation
      expect(entry.color.l).toBe(50)
    })

    it('should allow multiple unique notes', () => {
      expect(manager.addNote('C', 4, 0.8)).toBe(true)
      expect(manager.addNote('E', 4, 0.7)).toBe(true)
      expect(manager.addNote('G', 4, 0.9)).toBe(true)
      
      expect(manager.getCount()).toBe(3)
      expect(manager.hasNote('C')).toBe(true)
      expect(manager.hasNote('E')).toBe(true)
      expect(manager.hasNote('G')).toBe(true)
    })

    it('should reject notes when palette is full (24 max)', () => {
      // Add 12 chromatic notes
      const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      
      // Add each note twice (different octaves) to reach 24
      notes.forEach(note => {
        manager.addNote(note as any, 4, 0.8)
      })
      notes.forEach(note => {
        manager.addNote(note as any, 5, 0.8)
      })
      
      expect(manager.getCount()).toBe(MAX_PALETTE_SIZE)
      expect(manager.isFull()).toBe(true)
      
      // Try to add one more
      const result = manager.addNote('C', 6, 0.8)
      expect(result).toBe(false)
      expect(manager.getCount()).toBe(MAX_PALETTE_SIZE)
    })
  })

  describe('getPalette', () => {
    it('should return empty array for new palette', () => {
      const palette = manager.getPalette()
      expect(palette).toHaveLength(0)
      expect(Array.isArray(palette)).toBe(true)
    })

    it('should return copy of entries (not reference)', () => {
      manager.addNote('C', 4, 0.8)
      
      const palette1 = manager.getPalette()
      const palette2 = manager.getPalette()
      
      expect(palette1).not.toBe(palette2) // Different array instances
      expect(palette1).toEqual(palette2) // Same content
    })

    it('should return all added entries in order', () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      manager.addNote('G', 4, 0.9)
      
      const palette = manager.getPalette()
      expect(palette).toHaveLength(3)
      expect(palette[0].note).toBe('C')
      expect(palette[1].note).toBe('E')
      expect(palette[2].note).toBe('G')
    })
  })

  describe('clear', () => {
    it('should clear all entries and reset tracker', () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      manager.addNote('G', 4, 0.9)
      
      expect(manager.getCount()).toBe(3)
      
      manager.clear()
      
      expect(manager.getCount()).toBe(0)
      expect(manager.getPalette()).toHaveLength(0)
      expect(manager.hasNote('C')).toBe(false)
      expect(manager.isFull()).toBe(false)
    })

    it('should allow adding notes after clear', () => {
      manager.addNote('C', 4, 0.8)
      manager.clear()
      
      const result = manager.addNote('C', 4, 0.8)
      expect(result).toBe(true)
      expect(manager.getCount()).toBe(1)
    })
  })

  describe('save', () => {
    it('should save palette to localStorage and return ID', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      
      const id = await manager.save('Test Palette', 'calm')
      
      expect(id).toBeTruthy()
      expect(typeof id).toBe('string')
      expect(id.length).toBeGreaterThan(0)
    })

    it('should save palette with correct structure', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      manager.addNote('G', 4, 0.9)
      
      const id = await manager.save('C Major Chord', 'happy')
      
      // Load it back using storage directly to verify
      const { loadPalette } = await import('../../src/core/palette/storage')
      const saved = loadPalette(id)
      
      expect(saved).not.toBeNull()
      expect(saved!.name).toBe('C Major Chord')
      expect(saved!.emotion).toBe('happy')
      expect(saved!.entries).toHaveLength(3)
      expect(saved!.timestamp).toBeGreaterThan(0)
    })

    it('should preserve current palette after saving', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      
      const beforeSave = manager.getPalette()
      await manager.save('Test', 'calm')
      const afterSave = manager.getPalette()
      
      expect(afterSave).toEqual(beforeSave)
      expect(manager.getCount()).toBe(2)
    })
  })

  describe('load', () => {
    it('should load saved palette and replace current state', async () => {
      // Create and save a palette
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      const id = await manager.save('Original', 'calm')
      
      // Clear and add different notes
      manager.clear()
      manager.addNote('G', 4, 0.9)
      expect(manager.getCount()).toBe(1)
      
      // Load saved palette
      const loaded = await manager.load(id)
      
      expect(loaded).toHaveLength(2)
      expect(manager.getCount()).toBe(2)
      expect(manager.hasNote('C')).toBe(true)
      expect(manager.hasNote('E')).toBe(true)
      expect(manager.hasNote('G')).toBe(false) // Previous state cleared
    })

    it('should throw error for non-existent palette', async () => {
      await expect(manager.load('non-existent-id')).rejects.toThrow('Palette not found')
    })

    it('should restore palette entries with correct colors', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('G', 5, 0.6)
      const id = await manager.save('Test', 'calm')
      
      manager.clear()
      const loaded = await manager.load(id)
      
      expect(loaded[0].note).toBe('C')
      expect(loaded[0].octave).toBe(4)
      expect(loaded[0].color.h).toBe(0) // C = red
      
      expect(loaded[1].note).toBe('G')
      expect(loaded[1].octave).toBe(5)
      expect(loaded[1].color.h).toBe(210) // G = cyan
    })

    it('should rebuild tracker correctly after load', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      const id = await manager.save('Test', 'calm')
      
      manager.clear()
      await manager.load(id)
      
      // Tracker should prevent duplicates
      expect(manager.addNote('C', 6, 0.9)).toBe(false) // Duplicate
      expect(manager.addNote('D', 4, 0.8)).toBe(true) // New note
    })
  })

  describe('getAllSaved', () => {
    it('should return empty array when no palettes saved', async () => {
      const saved = await manager.getAllSaved()
      expect(saved).toHaveLength(0)
    })

    it('should return all saved palettes', async () => {
      // Create and save multiple palettes
      const manager1 = new PaletteManager()
      manager1.addNote('C', 4, 0.8)
      await manager1.save('Palette 1', 'calm')
      
      const manager2 = new PaletteManager()
      manager2.addNote('G', 4, 0.9)
      await manager2.save('Palette 2', 'energetic')
      
      const manager3 = new PaletteManager()
      manager3.addNote('E', 4, 0.7)
      await manager3.save('Palette 3', 'melancholic')
      
      const saved = await manager.getAllSaved()
      expect(saved).toHaveLength(3)
      expect(saved.map(p => p.name)).toContain('Palette 1')
      expect(saved.map(p => p.name)).toContain('Palette 2')
      expect(saved.map(p => p.name)).toContain('Palette 3')
    })

    it('should return palettes sorted by timestamp (newest first)', async () => {
      // Save palettes with delays to ensure different timestamps
      const manager1 = new PaletteManager()
      manager1.addNote('C', 4, 0.8)
      await manager1.save('First', 'calm')
      
      await new Promise(resolve => setTimeout(resolve, 10))
      
      const manager2 = new PaletteManager()
      manager2.addNote('G', 4, 0.9)
      await manager2.save('Second', 'energetic')
      
      await new Promise(resolve => setTimeout(resolve, 10))
      
      const manager3 = new PaletteManager()
      manager3.addNote('E', 4, 0.7)
      await manager3.save('Third', 'melancholic')
      
      const saved = await manager.getAllSaved()
      expect(saved[0].name).toBe('Third') // Newest
      expect(saved[1].name).toBe('Second')
      expect(saved[2].name).toBe('First') // Oldest
    })
  })

  describe('delete', () => {
    it('should delete saved palette', async () => {
      manager.addNote('C', 4, 0.8)
      const id = await manager.save('To Delete', 'calm')
      
      const deleted = await manager.delete(id)
      expect(deleted).toBe(true)
      
      // Verify it's gone
      await expect(manager.load(id)).rejects.toThrow()
    })

    it('should return false when deleting non-existent palette', async () => {
      const deleted = await manager.delete('non-existent')
      expect(deleted).toBe(false)
    })

    it('should not affect current palette when deleting saved palette', async () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      const id = await manager.save('Saved', 'calm')
      
      const beforeDelete = manager.getPalette()
      await manager.delete(id)
      const afterDelete = manager.getPalette()
      
      expect(afterDelete).toEqual(beforeDelete)
      expect(manager.getCount()).toBe(2)
    })
  })

  describe('getStats', () => {
    it('should return correct statistics for empty palette', () => {
      const stats = manager.getStats()
      
      expect(stats.count).toBe(0)
      expect(stats.isFull).toBe(false)
      expect(stats.notes).toHaveLength(0)
    })

    it('should return correct statistics for palette with notes', () => {
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      manager.addNote('G', 4, 0.9)
      
      const stats = manager.getStats()
      
      expect(stats.count).toBe(3)
      expect(stats.isFull).toBe(false)
      expect(stats.notes).toHaveLength(3)
      expect(stats.notes).toContain('C')
      expect(stats.notes).toContain('E')
      expect(stats.notes).toContain('G')
    })

    it('should indicate when palette is full', () => {
      // Add 24 notes to fill palette
      const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      notes.forEach(note => manager.addNote(note as any, 4, 0.8))
      notes.forEach(note => manager.addNote(note as any, 5, 0.8))
      
      const stats = manager.getStats()
      
      expect(stats.count).toBe(MAX_PALETTE_SIZE)
      expect(stats.isFull).toBe(true)
    })
  })

  describe('integration scenarios', () => {
    it('should handle complete workflow: create → save → load → modify → save again', async () => {
      // Create initial palette
      manager.addNote('C', 4, 0.8)
      manager.addNote('E', 4, 0.7)
      const id1 = await manager.save('Original', 'calm')
      
      // Clear and load
      manager.clear()
      await manager.load(id1)
      expect(manager.getCount()).toBe(2)
      
      // Modify loaded palette
      manager.addNote('G', 4, 0.9)
      expect(manager.getCount()).toBe(3)
      
      // Save as new palette
      const id2 = await manager.save('Modified', 'happy')
      
      // Verify both palettes exist
      const saved = await manager.getAllSaved()
      expect(saved).toHaveLength(2)
      
      // Load original, verify unchanged
      await manager.load(id1)
      expect(manager.getCount()).toBe(2)
      
      // Load modified, verify changes
      await manager.load(id2)
      expect(manager.getCount()).toBe(3)
    })

    it('should handle rapid add/clear cycles', () => {
      for (let i = 0; i < 5; i++) {
        manager.addNote('C', 4, 0.8)
        manager.addNote('E', 4, 0.7)
        expect(manager.getCount()).toBe(2)
        
        manager.clear()
        expect(manager.getCount()).toBe(0)
      }
      
      // Final add should work
      expect(manager.addNote('G', 4, 0.9)).toBe(true)
    })

    it('should maintain data integrity across multiple managers', async () => {
      // Manager 1: Create and save
      const manager1 = new PaletteManager()
      manager1.addNote('C', 4, 0.8)
      manager1.addNote('E', 4, 0.7)
      const id = await manager1.save('Shared', 'calm')
      
      // Manager 2: Load same palette
      const manager2 = new PaletteManager()
      await manager2.load(id)
      
      // Should have identical data
      expect(manager2.getPalette()).toEqual(manager1.getPalette())
    })
  })
})
