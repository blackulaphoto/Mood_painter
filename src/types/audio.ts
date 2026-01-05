/**
 * Audio Type Definitions
 * Defines types for musical notes, ADSR envelopes, and note events
 */

export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B'

export type Octave = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface NoteEvent {
  note: NoteName
  octave: Octave
  velocity: number // 0-1
  timestamp: number
}

export interface ADSREnvelope {
  attack: number   // seconds
  decay: number    // seconds
  sustain: number  // 0-1 amplitude
  release: number  // seconds
}

export interface Voice {
  id: string
  inUse: boolean
}
