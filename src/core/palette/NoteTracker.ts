/**
 * Note Tracker
 * Tracks unique notes to prevent duplicates in palette
 * Enforces maximum palette size limit
 */

import { NoteName } from '../../types/audio'
import { MAX_PALETTE_SIZE } from '../../utils/constants'

export class NoteTracker {
  private notes: Set<NoteName> = new Set()

  /**
   * Check if note already exists in tracker
   */
  hasNote(note: NoteName): boolean {
    return this.notes.has(note)
  }

  /**
   * Add note to tracker if unique and under max limit
   * Returns true if added, false if rejected (duplicate or at max)
   */
  addNote(note: NoteName): boolean {
    // Check if already exists
    if (this.notes.has(note)) {
      return false
    }

    // Check if at capacity
    if (this.notes.size >= MAX_PALETTE_SIZE) {
      return false
    }

    // Add note
    this.notes.add(note)
    return true
  }

  /**
   * Remove note from tracker
   */
  removeNote(note: NoteName): boolean {
    return this.notes.delete(note)
  }

  /**
   * Clear all tracked notes
   */
  clear(): void {
    this.notes.clear()
  }

  /**
   * Get count of tracked notes
   */
  getCount(): number {
    return this.notes.size
  }

  /**
   * Get all tracked notes as array
   */
  getNotes(): NoteName[] {
    return Array.from(this.notes)
  }

  /**
   * Check if tracker is at max capacity
   */
  isFull(): boolean {
    return this.notes.size >= MAX_PALETTE_SIZE
  }
}
