/**
 * Color Mapper
 * Converts musical note events to HSL color values with rich variations
 */

import { NoteName } from '../../types/audio'
import { HSLColor } from '../../types/palette'
import {
  noteToColorWithMode,
  enrichColor,
  hslToString,
  hslToRgb,
  ColorMode
} from '../../utils/colorMapping'

export class ColorMapper {
  private colorMode: ColorMode = 'shimmer'

  /**
   * Set color mode for all future color generation
   */
  setColorMode(mode: ColorMode): void {
    this.colorMode = mode
  }

  /**
   * Get current color mode
   */
  getColorMode(): ColorMode {
    return this.colorMode
  }

  /**
   * Convert note name and velocity to HSL color
   */
  noteToColor(note: NoteName, velocity: number, variation: number = 0): HSLColor {
    return noteToColorWithMode(note, velocity, this.colorMode, variation)
  }

  /**
   * Enrich color with variation (for particle diversity)
   */
  enrichColor(color: HSLColor, intensity: number = 0.3): HSLColor {
    return enrichColor(color, intensity)
  }

  /**
   * Convert HSL color to CSS string
   */
  colorToString(color: HSLColor): string {
    return hslToString(color)
  }

  /**
   * Convert HSL color to RGB for Three.js
   */
  colorToRgb(color: HSLColor): { r: number; g: number; b: number } {
    return hslToRgb(color)
  }
}
