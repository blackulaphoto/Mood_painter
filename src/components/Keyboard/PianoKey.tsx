/**
 * Piano Key Component
 * Individual piano key with mouse and touch interaction
 */

import React, { useState, useCallback } from 'react'
import { NoteName, Octave } from '../../types/audio'
import './PianoKey.css'

interface PianoKeyProps {
  note: NoteName
  octave: Octave
  isBlackKey: boolean
  onPress: (note: NoteName, octave: Octave, velocity: number) => void
  onRelease: (note: NoteName, octave: Octave) => void
  color?: string // HSL color for key overlay
  keyboardHint?: string // Computer keyboard key hint
}

export function PianoKey({ 
  note, 
  octave, 
  isBlackKey, 
  onPress, 
  onRelease,
  color,
  keyboardHint
}: PianoKeyProps) {
  const [isPressed, setIsPressed] = useState(false)

  const handlePress = useCallback((velocity: number) => {
    if (isPressed) return
    
    setIsPressed(true)
    onPress(note, octave, velocity)
  }, [isPressed, note, octave, onPress])

  const handleRelease = useCallback(() => {
    if (!isPressed) return
    
    setIsPressed(false)
    onRelease(note, octave)
  }, [isPressed, note, octave, onRelease])

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    // Calculate velocity based on vertical position
    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top
    const velocity = 0.5 + (y / rect.height) * 0.5 // 0.5 to 1.0
    handlePress(velocity)
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    e.preventDefault()
    handleRelease()
  }

  const handleMouseLeave = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isPressed) {
      handleRelease()
    }
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = e.touches[0]
    const rect = e.currentTarget.getBoundingClientRect()
    const y = touch.clientY - rect.top
    const velocity = 0.5 + (y / rect.height) * 0.5
    handlePress(velocity)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    handleRelease()
  }

  const keyClass = `piano-key ${isBlackKey ? 'black-key' : 'white-key'} ${isPressed ? 'pressed' : ''}`

  return (
    <div
      className={keyClass}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={color ? {
        background: isPressed ? color : undefined,
        borderColor: color ? color : undefined
      } : undefined}
    >
      <div className="key-labels">
        <span className="key-label">{note}</span>
        {keyboardHint && (
          <span className="keyboard-hint-label">{keyboardHint}</span>
        )}
      </div>
    </div>
  )
}
