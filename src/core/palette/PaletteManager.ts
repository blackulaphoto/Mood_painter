/**
 * Palette Manager
 * Orchestrates note tracking, color mapping, and palette persistence
 * High-level API for managing the current palette state
 */

import { NoteName, Octave } from '../../types/audio'
import { PaletteEntry, SavedPalette } from '../../types/palette'
import { NoteTracker } from './NoteTracker'
import { ColorMapper } from '../visual/ColorMapper'
import { savePalette, loadPalette, getAllPalettes, deletePalette } from './storage'

export class PaletteManager {
  private tracker: NoteTracker
  private colorMapper: ColorMapper
  private entries: PaletteEntry[]

  constructor(colorMapper?: ColorMapper) {
    this.tracker = new NoteTracker()
    this.colorMapper = colorMapper || new ColorMapper()
    this.entries = []
  }

  /**
   * Add a note to the current palette
   * Only adds if note is unique and under max limit
   * @returns true if added, false if rejected (duplicate or at max)
   */
  addNote(note: NoteName, octave: Octave, velocity: number): boolean {
    // Try to add to tracker (checks uniqueness and max limit)
    const added = this.tracker.addNote(note)
    
    if (!added) {
      return false
    }

    // Generate color for this note
    const color = this.colorMapper.noteToColor(note, velocity)

    // Add to entries
    this.entries.push({
      id: `${note}${octave}`,
      note,
      octave,
      color
    })

    return true
  }

  /**
   * Check if note already exists in palette
   */
  hasNote(note: NoteName): boolean {
    return this.tracker.hasNote(note)
  }

  /**
   * Get current palette entries
   */
  getPalette(): PaletteEntry[] {
    return [...this.entries] // Return copy to prevent external mutation
  }

  /**
   * Get count of notes in current palette
   */
  getCount(): number {
    return this.entries.length
  }

  /**
   * Check if palette is at max capacity
   */
  isFull(): boolean {
    return this.tracker.isFull()
  }

  /**
   * Clear current palette (reset to empty state)
   */
  clear(): void {
    this.tracker.clear()
    this.entries = []
  }

  /**
   * Save current palette to localStorage
   * @param name - User-provided name for the palette
   * @param emotion - User-provided emotion tag
   * @returns Palette ID
   */
  async save(name: string, emotion: string): Promise<string> {
    // Generate unique ID
    const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const palette: SavedPalette = {
      id,
      name,
      emotion,
      entries: [...this.entries],
      timestamp: Date.now()
    }

    // Save to localStorage
    savePalette(palette)

    return id
  }

  /**
   * Load a saved palette from localStorage
   * Clears current palette and replaces with loaded data
   * @param id - Palette ID to load
   * @returns Loaded palette entries
   * @throws Error if palette not found
   */
  async load(id: string): Promise<PaletteEntry[]> {
    const palette = loadPalette(id)

    if (!palette) {
      throw new Error(`Palette not found: ${id}`)
    }

    // Clear current state
    this.clear()

    // Load entries
    this.entries = [...palette.entries]

    // Rebuild tracker with loaded notes
    palette.entries.forEach(entry => {
      this.tracker.addNote(entry.note)
    })

    return this.entries
  }

  /**
   * Get all saved palettes from localStorage
   * @returns Array of saved palettes, sorted by timestamp (newest first)
   */
  async getAllSaved(): Promise<SavedPalette[]> {
    return getAllPalettes()
  }

  /**
   * Delete a saved palette from localStorage
   * @param id - Palette ID to delete
   * @returns true if deleted, false if not found
   */
  async delete(id: string): Promise<boolean> {
    return deletePalette(id)
  }

  /**
   * Get palette statistics
   */
  getStats(): {
    count: number
    isFull: boolean
    notes: NoteName[]
  } {
    return {
      count: this.getCount(),
      isFull: this.isFull(),
      notes: this.tracker.getNotes()
    }
  }
}
