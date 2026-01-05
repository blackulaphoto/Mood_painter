/**
 * Color Mapping Utilities
 * Convert musical properties to HSL color values with rich variations
 */

import { NoteName } from '../types/audio'
import { HSLColor } from '../types/palette'
import { noteNameToSemitone } from './noteMapping'

export type ColorMode =
  | 'vibrant'
  | 'deep'
  | 'pastel'
  | 'neon'
  | 'crimson'
  | 'shimmer'
  | 'jewel'
  | 'earth'

interface ColorModeConfig {
  saturation: [number, number]
  lightness: [number, number]
  hueShift?: number
  variance?: number
}

const COLOR_MODES: Record<ColorMode, ColorModeConfig> = {
  vibrant: {
    saturation: [75, 95],
    lightness: [50, 65]
  },
  deep: {
    saturation: [55, 80],
    lightness: [25, 40]
  },
  pastel: {
    saturation: [35, 55],
    lightness: [70, 85]
  },
  neon: {
    saturation: [95, 100],
    lightness: [60, 75]
  },
  crimson: {
    saturation: [65, 90],
    lightness: [30, 45],
    hueShift: -10
  },
  shimmer: {
    saturation: [60, 90],
    lightness: [55, 80],
    variance: 15
  },
  jewel: {
    saturation: [70, 95],
    lightness: [35, 50]
  },
  earth: {
    saturation: [40, 65],
    lightness: [40, 60],
    hueShift: 15
  }
}

/**
 * Convert note name to hue (0-360)
 * Maps chromatic circle: C=0, C#=30, D=60, ..., B=330
 */
export function noteToHue(note: NoteName): number {
  const semitone = noteNameToSemitone(note)
  return (semitone / 12) * 360
}

/**
 * Convert velocity (0-1) to saturation based on color mode
 */
export function velocityToSaturation(velocity: number, mode: ColorMode = 'vibrant'): number {
  const config = COLOR_MODES[mode]
  const range = config.saturation[1] - config.saturation[0]
  return config.saturation[0] + (velocity * range)
}

/**
 * Convert velocity to lightness based on color mode
 */
export function velocityToLightness(velocity: number, mode: ColorMode = 'vibrant'): number {
  const config = COLOR_MODES[mode]
  const range = config.lightness[1] - config.lightness[0]
  return config.lightness[0] + (velocity * range)
}

/**
 * Get color with mode-based variations
 */
export function noteToColorWithMode(
  note: NoteName,
  velocity: number,
  mode: ColorMode = 'vibrant',
  variation: number = 0
): HSLColor {
  const config = COLOR_MODES[mode]
  let hue = noteToHue(note)

  if (config.hueShift) {
    hue = (hue + config.hueShift + 360) % 360
  }

  if (config.variance && variation > 0) {
    const variance = config.variance * variation
    hue = (hue + (Math.random() - 0.5) * 2 * variance + 360) % 360
  }

  const saturation = velocityToSaturation(velocity, mode)
  const lightness = velocityToLightness(velocity, mode)

  return {
    h: Math.round(hue),
    s: Math.round(saturation),
    l: Math.round(lightness)
  }
}

/**
 * Enrich color with subtle variation (for particle diversity)
 */
export function enrichColor(color: HSLColor, intensity: number = 0.3): HSLColor {
  const hueVar = (Math.random() - 0.5) * 25 * intensity
  const satVar = (Math.random() - 0.5) * 20 * intensity
  const lightVar = (Math.random() - 0.5) * 20 * intensity

  return {
    h: Math.round((color.h + hueVar + 360) % 360),
    s: Math.max(0, Math.min(100, Math.round(color.s + satVar))),
    l: Math.max(5, Math.min(95, Math.round(color.l + lightVar)))
  }
}

/**
 * Get complementary color (opposite on color wheel)
 */
export function getComplementaryColor(color: HSLColor): HSLColor {
  return {
    h: (color.h + 180) % 360,
    s: color.s,
    l: color.l
  }
}

/**
 * Get triadic colors (120 degrees apart on color wheel)
 */
export function getTriadicColors(color: HSLColor): [HSLColor, HSLColor, HSLColor] {
  return [
    color,
    { h: (color.h + 120) % 360, s: color.s, l: color.l },
    { h: (color.h + 240) % 360, s: color.s, l: color.l }
  ]
}

/**
 * Convert HSL color object to CSS string
 */
export function hslToString(color: HSLColor): string {
  return `hsl(${Math.round(color.h)}, ${Math.round(color.s)}%, ${Math.round(color.l)}%)`
}

/**
 * Convert HSL color to RGB for Three.js
 */
export function hslToRgb(color: HSLColor): { r: number; g: number; b: number } {
  const h = color.h / 360
  const s = color.s / 100
  const l = color.l / 100

  let r, g, b

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q

    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return { r, g, b }
}
