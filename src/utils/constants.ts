/**
 * Constants & Configuration
 * App-wide constants for Mood Painter
 */

import { NoteName } from '../types/audio'

// Palette Configuration
export const MAX_PALETTE_SIZE = 24
export const STORAGE_PREFIX = 'mood_painter_palette_'

// Particle System Configuration
export const MAX_PARTICLES = 12000
export const PARTICLE_LIFESPAN = 8 // seconds
export const PARTICLES_PER_NOTE = 80

// Audio Configuration
export const POLYPHONY_VOICES = 6
export const DEFAULT_REVERB = 0.3
export const DEFAULT_VOLUME = 0.7
export const DEFAULT_ADSR = {
  attack: 0.1,
  decay: 0.2,
  sustain: 0.7,
  release: 0.8
}

// Note Configuration
export const CHROMATIC_NOTES: NoteName[] = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
]

export const DEFAULT_OCTAVE = 4
export const MIN_OCTAVE = 2
export const MAX_OCTAVE = 6

// Keyboard Configuration
export const DESKTOP_KEY_COUNT = 24
export const MOBILE_KEY_COUNT = 12

// Color Configuration
export const DEFAULT_LIGHTNESS = 50 // %
export const MIN_SATURATION = 30 // %
export const MAX_SATURATION = 90 // %

// Performance Configuration
export const TARGET_FPS = 60
export const PARTICLE_UPDATE_INTERVAL = 1000 / TARGET_FPS // ms
