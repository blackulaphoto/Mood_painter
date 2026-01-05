/**
 * Color Bubble Component
 * Displays a single color from the palette with note label
 */

import { PaletteEntry } from '../../types/palette'
import './ColorBubble.css'

interface ColorBubbleProps {
  entry: PaletteEntry
  size?: 'small' | 'medium' | 'large'
}

export function ColorBubble({ entry, size = 'medium' }: ColorBubbleProps) {
  const { note, color } = entry
  const colorString = `hsl(${color.h}, ${color.s}%, ${color.l}%)`
  const highlight = `hsl(${color.h}, ${Math.min(100, color.s + 6)}%, ${Math.min(95, color.l + 14)}%)`
  const shadow = `hsl(${color.h}, ${Math.max(20, color.s - 8)}%, ${Math.max(8, color.l - 14)}%)`

  return (
    <div className={`color-bubble ${size}`}>
      <div 
        className="bubble-circle"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 30%, ${highlight}, ${colorString} 48%, ${shadow} 90%)`
        }}
      >
        <span className="bubble-label">{note}</span>
      </div>
    </div>
  )
}
