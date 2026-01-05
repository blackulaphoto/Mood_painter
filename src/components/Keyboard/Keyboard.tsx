/**
 * Keyboard Component
 * Full piano keyboard with 24 keys (2 octaves)
 */

import { useCallback, useMemo } from 'react'
import { PianoKey } from './PianoKey'
import { useApp } from '../../context/AppContext'
import { NoteName, Octave } from '../../types/audio'
import { CHROMATIC_NOTES } from '../../utils/constants'
import { getKeyForNote } from '../../hooks/useKeyboardShortcuts'
import './Keyboard.css'

interface KeyDefinition {
  note: NoteName
  octave: Octave
  isBlackKey: boolean
}

export function Keyboard() {
  const { playNote, stopNote, paletteManager, paletteVersion } = useApp()

  // Generate 24 keys (C4 to B5)
  const keys = useMemo((): KeyDefinition[] => {
    const result: KeyDefinition[] = []
    
    for (let octave = 4; octave <= 5; octave++) {
      for (const note of CHROMATIC_NOTES) {
        result.push({
          note,
          octave: octave as Octave,
          isBlackKey: note.includes('#')
        })
      }
    }
    
    return result
  }, [])

  // Get color for a key if it's in the palette
  const getKeyColor = useCallback((note: NoteName): string | undefined => {
    if (!paletteManager) return undefined
    
    const palette = paletteManager.getPalette()
    const entry = palette.find(e => e.note === note)
    
    if (entry) {
      return `hsl(${entry.color.h}, ${entry.color.s}%, ${entry.color.l}%)`
    }
    
    return undefined
  }, [paletteManager, paletteVersion])

  const handlePress = useCallback((note: NoteName, octave: Octave, velocity: number) => {
    playNote(note, octave, velocity)
  }, [playNote])

  const handleRelease = useCallback((note: NoteName, octave: Octave) => {
    stopNote(note, octave)
  }, [stopNote])

  // Separate white and black keys for layering
  const whiteKeys = keys.filter(k => !k.isBlackKey)
  const blackKeys = keys.filter(k => k.isBlackKey)

  return (
    <div className="keyboard-container">
      <div className="keyboard">
        {/* White keys first (background layer) */}
        <div className="white-keys">
          {whiteKeys.map((key) => (
            <PianoKey
              key={`${key.note}${key.octave}`}
              note={key.note}
              octave={key.octave}
              isBlackKey={false}
              onPress={handlePress}
              onRelease={handleRelease}
              color={getKeyColor(key.note)}
              keyboardHint={getKeyForNote(key.note, key.octave) || undefined}
            />
          ))}
        </div>

        {/* Black keys second (foreground layer) */}
        <div className="black-keys">
          {blackKeys.map((key) => (
            <PianoKey
              key={`${key.note}${key.octave}`}
              note={key.note}
              octave={key.octave}
              isBlackKey={true}
              onPress={handlePress}
              onRelease={handleRelease}
              color={getKeyColor(key.note)}
              keyboardHint={getKeyForNote(key.note, key.octave) || undefined}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
