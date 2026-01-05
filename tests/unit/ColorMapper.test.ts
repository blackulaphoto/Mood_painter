import { describe, it, expect, beforeEach } from 'vitest'
import { ColorMapper } from '../../src/core/visual/ColorMapper'

describe('T4: Color Mapper', () => {
  let mapper: ColorMapper

  beforeEach(() => {
    mapper = new ColorMapper()
  })

  describe('noteToColor', () => {
    it('should convert C with velocity 0.8 to red hue', () => {
      const color = mapper.noteToColor('C', 0.8)
      expect(color.h).toBe(0) // Red
      expect(color.s).toBeCloseTo(78, 0)
      expect(color.l).toBe(50)
    })

    it('should convert G with velocity 0.6 to cyan hue', () => {
      const color = mapper.noteToColor('G', 0.6)
      expect(color.h).toBe(210) // Cyan
      expect(color.s).toBeCloseTo(66, 0)
      expect(color.l).toBe(50)
    })

    it('should handle low velocity (soft note)', () => {
      const color = mapper.noteToColor('E', 0.2)
      expect(color.h).toBe(120) // Yellow-ish
      expect(color.s).toBeCloseTo(42, 0) // Lower saturation
    })

    it('should handle high velocity (hard note)', () => {
      const color = mapper.noteToColor('A', 1.0)
      expect(color.h).toBe(270) // Purple-ish
      expect(color.s).toBe(90) // High saturation
    })
  })

  describe('colorToString', () => {
    it('should convert color to CSS string', () => {
      const color = { h: 0, s: 50, l: 50 }
      const cssString = mapper.colorToString(color)
      expect(cssString).toBe('hsl(0, 50%, 50%)')
    })
  })

  describe('colorToRgb', () => {
    it('should convert red HSL to RGB', () => {
      const color = { h: 0, s: 100, l: 50 }
      const rgb = mapper.colorToRgb(color)
      expect(rgb.r).toBeCloseTo(1, 1)
      expect(rgb.g).toBeCloseTo(0, 1)
      expect(rgb.b).toBeCloseTo(0, 1)
    })

    it('should convert green HSL to RGB', () => {
      const color = { h: 120, s: 100, l: 50 }
      const rgb = mapper.colorToRgb(color)
      expect(rgb.r).toBeCloseTo(0, 1)
      expect(rgb.g).toBeCloseTo(1, 1)
      expect(rgb.b).toBeCloseTo(0, 1)
    })
  })
})
