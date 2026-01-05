/**
 * Palette Type Definitions
 * Defines types for colors and palette management
 */

import { NoteName, Octave } from './audio'

export interface HSLColor {
  h: number  // 0-360
  s: number  // 0-100
  l: number  // 0-100
}

export interface PaletteEntry {
  id: string
  note: NoteName
  octave: Octave
  color: HSLColor
}

export interface SavedPalette {
  id: string
  name: string
  emotion: string
  entries: PaletteEntry[]
  timestamp: number
}
