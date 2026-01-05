import { describe, it, expect } from 'vitest'
import { noteToFrequency, noteNameToSemitone, semitoneToNoteName } from '../../src/utils/noteMapping'
import { noteToHue, velocityToSaturation, hslToString, hslToRgb } from '../../src/utils/colorMapping'

describe('T3: Note/Color Mapping Utilities', () => {
  describe('noteNameToSemitone', () => {
    it('should map C to 0', () => {
      expect(noteNameToSemitone('C')).toBe(0)
    })

    it('should map C# to 1', () => {
      expect(noteNameToSemitone('C#')).toBe(1)
    })

    it('should map G to 7', () => {
      expect(noteNameToSemitone('G')).toBe(7)
    })

    it('should map B to 11', () => {
      expect(noteNameToSemitone('B')).toBe(11)
    })
  })

  describe('noteToFrequency', () => {
    it('should map A4 to 440 Hz', () => {
      expect(noteToFrequency('A', 4)).toBeCloseTo(440, 1)
    })

    it('should map C4 to 261.63 Hz', () => {
      expect(noteToFrequency('C', 4)).toBeCloseTo(261.63, 1)
    })

    it('should map C5 to 523.25 Hz (octave higher)', () => {
      expect(noteToFrequency('C', 5)).toBeCloseTo(523.25, 1)
    })

    it('should map E4 to 329.63 Hz', () => {
      expect(noteToFrequency('E', 4)).toBeCloseTo(329.63, 1)
    })

    it('should map G4 to 392 Hz', () => {
      expect(noteToFrequency('G', 4)).toBeCloseTo(392, 1)
    })
  })

  describe('semitoneToNoteName', () => {
    it('should map 0 to C', () => {
      expect(semitoneToNoteName(0)).toBe('C')
    })

    it('should map 7 to G', () => {
      expect(semitoneToNoteName(7)).toBe('G')
    })

    it('should wrap 12 to C', () => {
      expect(semitoneToNoteName(12)).toBe('C')
    })
  })

  describe('noteToHue', () => {
    it('should map C to 0° (red)', () => {
      expect(noteToHue('C')).toBe(0)
    })

    it('should map C# to 30°', () => {
      expect(noteToHue('C#')).toBe(30)
    })

    it('should map D to 60°', () => {
      expect(noteToHue('D')).toBe(60)
    })

    it('should map G to 210° (cyan)', () => {
      expect(noteToHue('G')).toBe(210)
    })

    it('should map B to 330°', () => {
      expect(noteToHue('B')).toBe(330)
    })
  })

  describe('velocityToSaturation', () => {
    it('should map velocity 0 to min saturation (30%)', () => {
      expect(velocityToSaturation(0)).toBe(30)
    })

    it('should map velocity 1 to max saturation (90%)', () => {
      expect(velocityToSaturation(1)).toBe(90)
    })

    it('should map velocity 0.5 to mid saturation (60%)', () => {
      expect(velocityToSaturation(0.5)).toBe(60)
    })

    it('should map velocity 0.8 to 78%', () => {
      expect(velocityToSaturation(0.8)).toBeCloseTo(78, 0)
    })
  })

  describe('hslToString', () => {
    it('should convert HSL object to CSS string', () => {
      const color = { h: 0, s: 50, l: 50 }
      expect(hslToString(color)).toBe('hsl(0, 50%, 50%)')
    })

    it('should round values', () => {
      const color = { h: 210.5, s: 78.7, l: 50.2 }
      expect(hslToString(color)).toBe('hsl(211, 79%, 50%)')
    })
  })

  describe('hslToRgb', () => {
    it('should convert red (0°) to RGB', () => {
      const color = { h: 0, s: 100, l: 50 }
      const rgb = hslToRgb(color)
      expect(rgb.r).toBeCloseTo(1, 1)
      expect(rgb.g).toBeCloseTo(0, 1)
      expect(rgb.b).toBeCloseTo(0, 1)
    })

    it('should convert green (120°) to RGB', () => {
      const color = { h: 120, s: 100, l: 50 }
      const rgb = hslToRgb(color)
      expect(rgb.r).toBeCloseTo(0, 1)
      expect(rgb.g).toBeCloseTo(1, 1)
      expect(rgb.b).toBeCloseTo(0, 1)
    })

    it('should convert blue (240°) to RGB', () => {
      const color = { h: 240, s: 100, l: 50 }
      const rgb = hslToRgb(color)
      expect(rgb.r).toBeCloseTo(0, 1)
      expect(rgb.g).toBeCloseTo(0, 1)
      expect(rgb.b).toBeCloseTo(1, 1)
    })
  })
})
