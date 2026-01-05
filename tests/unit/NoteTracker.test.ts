import { describe, it, expect, beforeEach } from 'vitest'
import { NoteTracker } from '../../src/core/palette/NoteTracker'
import { MAX_PALETTE_SIZE } from '../../src/utils/constants'

describe('T5: Note Tracker', () => {
  let tracker: NoteTracker

  beforeEach(() => {
    tracker = new NoteTracker()
  })

  describe('addNote', () => {
    it('should allow adding unique note', () => {
      const result = tracker.addNote('C')
      expect(result).toBe(true)
      expect(tracker.getCount()).toBe(1)
    })

    it('should reject duplicate note', () => {
      tracker.addNote('C')
      const result = tracker.addNote('C')
      expect(result).toBe(false)
      expect(tracker.getCount()).toBe(1)
    })

    it('should allow multiple unique notes', () => {
      expect(tracker.addNote('C')).toBe(true)
      expect(tracker.addNote('E')).toBe(true)
      expect(tracker.addNote('G')).toBe(true)
      expect(tracker.getCount()).toBe(3)
    })

    it('should enforce max palette size (24 notes)', () => {
      // Add 24 notes (max)
      const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      notes.forEach(note => tracker.addNote(note as any))
      notes.forEach(note => tracker.addNote(note as any)) // Double (2 octaves)

      expect(tracker.getCount()).toBe(MAX_PALETTE_SIZE)
      expect(tracker.isFull()).toBe(true)

      // Try to add one more
      const result = tracker.addNote('C')
      expect(result).toBe(false)
      expect(tracker.getCount()).toBe(MAX_PALETTE_SIZE)
    })
  })

  describe('hasNote', () => {
    it('should return true for existing note', () => {
      tracker.addNote('C')
      expect(tracker.hasNote('C')).toBe(true)
    })

    it('should return false for non-existing note', () => {
      expect(tracker.hasNote('C')).toBe(false)
    })
  })

  describe('removeNote', () => {
    it('should remove existing note', () => {
      tracker.addNote('C')
      const result = tracker.removeNote('C')
      expect(result).toBe(true)
      expect(tracker.getCount()).toBe(0)
      expect(tracker.hasNote('C')).toBe(false)
    })

    it('should return false when removing non-existing note', () => {
      const result = tracker.removeNote('C')
      expect(result).toBe(false)
    })
  })

  describe('clear', () => {
    it('should remove all notes', () => {
      tracker.addNote('C')
      tracker.addNote('E')
      tracker.addNote('G')
      
      tracker.clear()
      
      expect(tracker.getCount()).toBe(0)
      expect(tracker.hasNote('C')).toBe(false)
      expect(tracker.hasNote('E')).toBe(false)
      expect(tracker.hasNote('G')).toBe(false)
    })
  })

  describe('getNotes', () => {
    it('should return array of tracked notes', () => {
      tracker.addNote('C')
      tracker.addNote('E')
      tracker.addNote('G')
      
      const notes = tracker.getNotes()
      expect(notes).toHaveLength(3)
      expect(notes).toContain('C')
      expect(notes).toContain('E')
      expect(notes).toContain('G')
    })

    it('should return empty array when no notes', () => {
      const notes = tracker.getNotes()
      expect(notes).toHaveLength(0)
    })
  })

  describe('isFull', () => {
    it('should return false when under capacity', () => {
      tracker.addNote('C')
      expect(tracker.isFull()).toBe(false)
    })

    it('should return true when at capacity', () => {
      // Add 24 unique notes
      const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      notes.forEach(note => tracker.addNote(note as any))
      notes.forEach(note => tracker.addNote(note as any)) // Add again to reach 24

      expect(tracker.isFull()).toBe(true)
    })
  })
})
