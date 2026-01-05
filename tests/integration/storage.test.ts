import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  savePalette,
  loadPalette,
  getAllPaletteIds,
  getAllPalettes,
  deletePalette,
  clearAllPalettes,
  exportPalette,
  importPalette
} from '../../src/core/palette/storage'
import { SavedPalette } from '../../src/types/palette'

describe('T6: Storage Operations', () => {
  // Mock palette for testing
  const mockPalette: SavedPalette = {
    id: 'test-123',
    name: 'Test Palette',
    emotion: 'calm',
    entries: [
      { note: 'C', octave: 4, color: { h: 0, s: 50, l: 50 } },
      { note: 'E', octave: 4, color: { h: 120, s: 60, l: 50 } },
      { note: 'G', octave: 4, color: { h: 210, s: 70, l: 50 } }
    ],
    timestamp: Date.now()
  }

  beforeEach(() => {
    // Clear localStorage before each test
    clearAllPalettes()
  })

  afterEach(() => {
    // Clean up after each test
    clearAllPalettes()
  })

  describe('savePalette', () => {
    it('should save palette to localStorage', () => {
      savePalette(mockPalette)
      
      const stored = localStorage.getItem(`mood_painter_palette_${mockPalette.id}`)
      expect(stored).not.toBeNull()
      
      const parsed = JSON.parse(stored!)
      expect(parsed.id).toBe(mockPalette.id)
      expect(parsed.name).toBe(mockPalette.name)
    })
  })

  describe('loadPalette', () => {
    it('should load palette from localStorage', () => {
      savePalette(mockPalette)
      const loaded = loadPalette('test-123')
      
      expect(loaded).not.toBeNull()
      expect(loaded!.id).toBe(mockPalette.id)
      expect(loaded!.name).toBe(mockPalette.name)
      expect(loaded!.entries).toHaveLength(3)
    })

    it('should return null for non-existent palette', () => {
      const loaded = loadPalette('non-existent')
      expect(loaded).toBeNull()
    })

    it('should return null for corrupted JSON', () => {
      localStorage.setItem('mood_painter_palette_corrupted', 'invalid json{')
      const loaded = loadPalette('corrupted')
      expect(loaded).toBeNull()
    })
  })

  describe('getAllPaletteIds', () => {
    it('should return empty array when no palettes', () => {
      const ids = getAllPaletteIds()
      expect(ids).toHaveLength(0)
    })

    it('should return all palette IDs', () => {
      const palette1 = { ...mockPalette, id: 'palette-1' }
      const palette2 = { ...mockPalette, id: 'palette-2' }
      const palette3 = { ...mockPalette, id: 'palette-3' }
      
      savePalette(palette1)
      savePalette(palette2)
      savePalette(palette3)
      
      const ids = getAllPaletteIds()
      expect(ids).toHaveLength(3)
      expect(ids).toContain('palette-1')
      expect(ids).toContain('palette-2')
      expect(ids).toContain('palette-3')
    })

    it('should not return non-palette localStorage items', () => {
      localStorage.setItem('other_key', 'other value')
      savePalette(mockPalette)
      
      const ids = getAllPaletteIds()
      expect(ids).toHaveLength(1)
      expect(ids[0]).toBe('test-123')
    })
  })

  describe('getAllPalettes', () => {
    it('should return all palettes sorted by timestamp (newest first)', () => {
      const palette1 = { ...mockPalette, id: 'p1', timestamp: 1000 }
      const palette2 = { ...mockPalette, id: 'p2', timestamp: 3000 }
      const palette3 = { ...mockPalette, id: 'p3', timestamp: 2000 }
      
      savePalette(palette1)
      savePalette(palette2)
      savePalette(palette3)
      
      const palettes = getAllPalettes()
      expect(palettes).toHaveLength(3)
      expect(palettes[0].id).toBe('p2') // Newest
      expect(palettes[1].id).toBe('p3')
      expect(palettes[2].id).toBe('p1') // Oldest
    })

    it('should skip corrupted palettes', () => {
      savePalette(mockPalette)
      localStorage.setItem('mood_painter_palette_corrupted', 'invalid json')
      
      const palettes = getAllPalettes()
      expect(palettes).toHaveLength(1)
      expect(palettes[0].id).toBe('test-123')
    })
  })

  describe('deletePalette', () => {
    it('should delete existing palette', () => {
      savePalette(mockPalette)
      expect(loadPalette('test-123')).not.toBeNull()
      
      const deleted = deletePalette('test-123')
      expect(deleted).toBe(true)
      expect(loadPalette('test-123')).toBeNull()
    })

    it('should return false when deleting non-existent palette', () => {
      const deleted = deletePalette('non-existent')
      expect(deleted).toBe(false)
    })
  })

  describe('clearAllPalettes', () => {
    it('should delete all palettes', () => {
      savePalette({ ...mockPalette, id: 'p1' })
      savePalette({ ...mockPalette, id: 'p2' })
      savePalette({ ...mockPalette, id: 'p3' })
      
      expect(getAllPaletteIds()).toHaveLength(3)
      
      clearAllPalettes()
      
      expect(getAllPaletteIds()).toHaveLength(0)
    })

    it('should not delete non-palette items', () => {
      localStorage.setItem('other_key', 'keep this')
      savePalette(mockPalette)
      
      clearAllPalettes()
      
      expect(localStorage.getItem('other_key')).toBe('keep this')
    })
  })

  describe('exportPalette', () => {
    it('should export palette as formatted JSON string', () => {
      const json = exportPalette(mockPalette)
      
      expect(json).toContain(mockPalette.id)
      expect(json).toContain(mockPalette.name)
      expect(json).toContain('"emotion": "calm"')
      
      // Verify it's valid JSON
      const parsed = JSON.parse(json)
      expect(parsed.id).toBe(mockPalette.id)
    })
  })

  describe('importPalette', () => {
    it('should import valid palette JSON', () => {
      const json = JSON.stringify(mockPalette)
      const imported = importPalette(json)
      
      expect(imported).not.toBeNull()
      expect(imported!.id).toBe(mockPalette.id)
      expect(imported!.name).toBe(mockPalette.name)
      expect(imported!.entries).toHaveLength(3)
    })

    it('should return null for invalid JSON', () => {
      const imported = importPalette('invalid json{')
      expect(imported).toBeNull()
    })

    it('should return null for incomplete palette structure', () => {
      const incomplete = JSON.stringify({ id: 'test', name: 'Test' }) // Missing entries
      const imported = importPalette(incomplete)
      expect(imported).toBeNull()
    })
  })
})
