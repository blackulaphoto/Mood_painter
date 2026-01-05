/**
 * Note Mapping Utilities
 * Convert note names to frequencies and semitone indices
 */

import { NoteName, Octave } from '../types/audio'
import { CHROMATIC_NOTES } from './constants'

/**
 * Convert note name to semitone index (0-11)
 * C = 0, C# = 1, D = 2, ..., B = 11
 */
export function noteNameToSemitone(note: NoteName): number {
  return CHROMATIC_NOTES.indexOf(note)
}

/**
 * Convert note name and octave to frequency in Hz
 * Uses A4 = 440Hz as reference
 * Formula: f = 440 * 2^((n-69)/12) where n is MIDI note number
 */
export function noteToFrequency(note: NoteName, octave: Octave): number {
  const semitone = noteNameToSemitone(note)
  // MIDI note number: C4 = 60, A4 = 69
  const midiNote = (octave + 1) * 12 + semitone
  // Calculate frequency using equal temperament formula
  const frequency = 440 * Math.pow(2, (midiNote - 69) / 12)
  return frequency
}

/**
 * Get note name from semitone index
 */
export function semitoneToNoteName(semitone: number): NoteName {
  const index = semitone % 12
  return CHROMATIC_NOTES[index]
}
