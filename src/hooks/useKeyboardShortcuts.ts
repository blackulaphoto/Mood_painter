/**
 * Keyboard Shortcuts Hook
 * Maps computer keyboard keys to piano notes
 */

import { useEffect } from 'react'
import { NoteName, Octave } from '../types/audio'

interface KeyMapping {
  key: string
  note: NoteName
  octave: Octave
}

// Standard QWERTY keyboard mapping to piano keys
// Two rows: ZSXDCVGBHNJM (lower octave) and Q2W3ER5T6Y7U (upper octave)
const KEY_MAPPINGS: KeyMapping[] = [
  // Lower octave (C4-B4)
  { key: 'z', note: 'C', octave: 4 },
  { key: 's', note: 'C#', octave: 4 },
  { key: 'x', note: 'D', octave: 4 },
  { key: 'd', note: 'D#', octave: 4 },
  { key: 'c', note: 'E', octave: 4 },
  { key: 'v', note: 'F', octave: 4 },
  { key: 'g', note: 'F#', octave: 4 },
  { key: 'b', note: 'G', octave: 4 },
  { key: 'h', note: 'G#', octave: 4 },
  { key: 'n', note: 'A', octave: 4 },
  { key: 'j', note: 'A#', octave: 4 },
  { key: 'm', note: 'B', octave: 4 },
  
  // Upper octave (C5-B5)
  { key: 'q', note: 'C', octave: 5 },
  { key: '2', note: 'C#', octave: 5 },
  { key: 'w', note: 'D', octave: 5 },
  { key: '3', note: 'D#', octave: 5 },
  { key: 'e', note: 'E', octave: 5 },
  { key: 'r', note: 'F', octave: 5 },
  { key: '5', note: 'F#', octave: 5 },
  { key: 't', note: 'G', octave: 5 },
  { key: '6', note: 'G#', octave: 5 },
  { key: 'y', note: 'A', octave: 5 },
  { key: '7', note: 'A#', octave: 5 },
  { key: 'u', note: 'B', octave: 5 },
]

interface UseKeyboardShortcutsOptions {
  onKeyPress: (note: NoteName, octave: Octave, velocity: number) => void
  onKeyRelease: (note: NoteName, octave: Octave) => void
  enabled?: boolean
}

export function useKeyboardShortcuts({
  onKeyPress,
  onKeyRelease,
  enabled = true
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    if (!enabled) {
      return
    }

    // Track which keys are currently pressed (prevent repeat)
    const pressedKeys = new Set<string>()

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in input field
      const target = event.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return
      }

      const key = event.key.toLowerCase()
      
      // Prevent key repeat
      if (pressedKeys.has(key)) {
        return
      }

      // Find mapping
      const mapping = KEY_MAPPINGS.find(m => m.key === key)
      if (!mapping) {
        return
      }

      event.preventDefault()
      pressedKeys.add(key)
      
      // Fixed velocity for keyboard (could vary based on shift key)
      const velocity = event.shiftKey ? 1.0 : 0.7
      
      onKeyPress(mapping.note, mapping.octave, velocity)
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      
      // Find mapping
      const mapping = KEY_MAPPINGS.find(m => m.key === key)
      if (!mapping) {
        return
      }

      event.preventDefault()
      pressedKeys.delete(key)
      
      onKeyRelease(mapping.note, mapping.octave)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [onKeyPress, onKeyRelease, enabled])
}

/**
 * Get keyboard key for a note (for display purposes)
 */
export function getKeyForNote(note: NoteName, octave: Octave): string | null {
  const mapping = KEY_MAPPINGS.find(m => m.note === note && m.octave === octave)
  return mapping ? mapping.key.toUpperCase() : null
}
