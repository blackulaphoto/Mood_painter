import { describe, it, expect } from 'vitest'
import type { NoteName, Octave, NoteEvent, HSLColor, PaletteEntry, SavedPalette } from '../types'

describe('T1: Type Definitions', () => {
  it('should allow valid NoteName values', () => {
    const notes: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    expect(notes).toHaveLength(12)
  })

  it('should allow valid Octave values', () => {
    const octaves: Octave[] = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    expect(octaves).toHaveLength(9)
  })

  it('should create valid NoteEvent', () => {
    const event: NoteEvent = {
      note: 'C',
      octave: 4,
      velocity: 0.8,
      timestamp: Date.now()
    }
    expect(event.note).toBe('C')
    expect(event.velocity).toBe(0.8)
  })

  it('should create valid HSLColor', () => {
    const color: HSLColor = { h: 0, s: 50, l: 50 }
    expect(color.h).toBe(0)
    expect(color.s).toBe(50)
    expect(color.l).toBe(50)
  })

  it('should create valid PaletteEntry', () => {
    const entry: PaletteEntry = {
      note: 'C',
      octave: 4,
      color: { h: 0, s: 50, l: 50 }
    }
    expect(entry.note).toBe('C')
    expect(entry.color.h).toBe(0)
  })

  it('should create valid SavedPalette', () => {
    const palette: SavedPalette = {
      id: 'test-123',
      name: 'Test Palette',
      emotion: 'calm',
      entries: [],
      timestamp: Date.now()
    }
    expect(palette.name).toBe('Test Palette')
    expect(palette.entries).toHaveLength(0)
  })
})
