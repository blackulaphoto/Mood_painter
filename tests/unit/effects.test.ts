import { describe, it, expect, beforeEach } from 'vitest'
import * as Tone from 'tone'
import {
  createADSREnvelope,
  createFilter,
  createReverb,
  createVolume,
  gainToDb,
  dbToGain,
  ADSR_PRESETS
} from '../../src/core/audio/effects'
import { DEFAULT_ADSR } from '../../src/utils/constants'

describe('T8: ADSR Envelope Generator', () => {
  describe('createADSREnvelope', () => {
    it('should create envelope with default settings', () => {
      const envelope = createADSREnvelope()
      
      expect(envelope).toBeInstanceOf(Tone.AmplitudeEnvelope)
      expect(envelope.attack).toBe(DEFAULT_ADSR.attack)
      expect(envelope.decay).toBe(DEFAULT_ADSR.decay)
      expect(envelope.sustain).toBe(DEFAULT_ADSR.sustain)
      expect(envelope.release).toBe(DEFAULT_ADSR.release)
    })

    it('should create envelope with custom settings', () => {
      const customADSR = {
        attack: 0.5,
        decay: 0.3,
        sustain: 0.7,
        release: 1.0
      }
      
      const envelope = createADSREnvelope(customADSR)
      
      expect(envelope.attack).toBe(0.5)
      expect(envelope.decay).toBe(0.3)
      expect(envelope.sustain).toBe(0.7)
      expect(envelope.release).toBe(1.0)
    })

    it('should create fast attack envelope (pluck)', () => {
      const envelope = createADSREnvelope(ADSR_PRESETS.pluck)
      
      expect(envelope.attack).toBe(0.001)
      expect(envelope.sustain).toBe(0.0) // No sustain for pluck
    })

    it('should create slow attack envelope (pad)', () => {
      const envelope = createADSREnvelope(ADSR_PRESETS.pad)
      
      expect(envelope.attack).toBeGreaterThan(0.3)
      expect(envelope.sustain).toBeGreaterThan(0.5)
    })
  })

  describe('createFilter', () => {
    it('should create lowpass filter with default settings', () => {
      const filter = createFilter()
      
      expect(filter).toBeInstanceOf(Tone.Filter)
      expect(filter.type).toBe('lowpass')
      expect(filter.frequency.value).toBe(2000)
      expect(filter.Q.value).toBe(1)
    })

    it('should create filter with custom cutoff and resonance', () => {
      const filter = createFilter(5000, 10)
      
      expect(filter.frequency.value).toBe(5000)
      expect(filter.Q.value).toBe(10)
    })

    it('should create filter with low cutoff (dark tone)', () => {
      const filter = createFilter(500, 1)
      
      expect(filter.frequency.value).toBe(500)
    })

    it('should create filter with high resonance (emphasis)', () => {
      const filter = createFilter(2000, 20)
      
      expect(filter.Q.value).toBe(20)
    })
  })

  describe('createReverb', () => {
    it('should create reverb with default settings', () => {
      const reverb = createReverb()
      
      expect(reverb).toBeInstanceOf(Tone.Reverb)
      expect(reverb.decay).toBe(2.5)
      expect(reverb.wet.value).toBe(0.3)
    })

    it('should create reverb with custom settings', () => {
      const reverb = createReverb(0.5, 3.0)
      
      expect(reverb.wet.value).toBe(0.5)
      expect(reverb.decay).toBe(3.0)
    })

    it('should create dry reverb (minimal effect)', () => {
      const reverb = createReverb(0.1, 1.0)
      
      expect(reverb.wet.value).toBe(0.1)
    })

    it('should create wet reverb (heavy effect)', () => {
      const reverb = createReverb(0.8, 5.0)
      
      expect(reverb.wet.value).toBe(0.8)
      expect(reverb.decay).toBe(5.0)
    })
  })

  describe('createVolume', () => {
    it('should create volume control with default (0dB)', () => {
      const volume = createVolume()
      
      expect(volume).toBeInstanceOf(Tone.Volume)
      expect(volume.volume.value).toBe(0)
    })

    it('should create volume with custom decibels', () => {
      const volume = createVolume(-10)
      
      expect(volume.volume.value).toBe(-10)
    })

    it('should create muted volume (-60dB)', () => {
      const volume = createVolume(-60)
      
      expect(volume.volume.value).toBe(-60)
    })
  })

  describe('gainToDb', () => {
    it('should convert full gain (1.0) to 0dB', () => {
      const db = gainToDb(1.0)
      expect(db).toBe(0)
    })

    it('should convert half gain (0.5) to ~-6dB', () => {
      const db = gainToDb(0.5)
      expect(db).toBeCloseTo(-6, 0)
    })

    it('should convert quarter gain (0.25) to ~-12dB', () => {
      const db = gainToDb(0.25)
      expect(db).toBeCloseTo(-12, 0)
    })

    it('should convert zero gain to -60dB (silence)', () => {
      const db = gainToDb(0)
      expect(db).toBe(-60)
    })

    it('should clamp above-unity gain to 0dB', () => {
      const db = gainToDb(1.5)
      expect(db).toBe(0)
    })

    it('should handle negative gain as silence', () => {
      const db = gainToDb(-0.5)
      expect(db).toBe(-60)
    })
  })

  describe('dbToGain', () => {
    it('should convert 0dB to full gain (1.0)', () => {
      const gain = dbToGain(0)
      expect(gain).toBe(1)
    })

    it('should convert -6dB to ~0.5 gain', () => {
      const gain = dbToGain(-6)
      expect(gain).toBeCloseTo(0.5, 1)
    })

    it('should convert -12dB to ~0.25 gain', () => {
      const gain = dbToGain(-12)
      expect(gain).toBeCloseTo(0.25, 1)
    })

    it('should convert -60dB to zero gain (silence)', () => {
      const gain = dbToGain(-60)
      expect(gain).toBe(0)
    })

    it('should clamp below -60dB to zero', () => {
      const gain = dbToGain(-100)
      expect(gain).toBe(0)
    })

    it('should clamp above 0dB to 1.0', () => {
      const gain = dbToGain(6)
      expect(gain).toBe(1)
    })
  })

  describe('gainToDb and dbToGain roundtrip', () => {
    it('should roundtrip correctly for 0.7 gain', () => {
      const originalGain = 0.7
      const db = gainToDb(originalGain)
      const backToGain = dbToGain(db)
      
      expect(backToGain).toBeCloseTo(originalGain, 2)
    })

    it('should roundtrip correctly for multiple values', () => {
      const testValues = [0.1, 0.3, 0.5, 0.7, 0.9, 1.0]
      
      testValues.forEach(gain => {
        const db = gainToDb(gain)
        const back = dbToGain(db)
        expect(back).toBeCloseTo(gain, 2)
      })
    })
  })

  describe('ADSR_PRESETS', () => {
    it('should have pluck preset with fast attack', () => {
      expect(ADSR_PRESETS.pluck).toBeDefined()
      expect(ADSR_PRESETS.pluck.attack).toBeLessThan(0.01)
      expect(ADSR_PRESETS.pluck.sustain).toBe(0)
    })

    it('should have pad preset with slow attack', () => {
      expect(ADSR_PRESETS.pad).toBeDefined()
      expect(ADSR_PRESETS.pad.attack).toBeGreaterThan(0.3)
      expect(ADSR_PRESETS.pad.release).toBeGreaterThan(1.0)
    })

    it('should have piano preset', () => {
      expect(ADSR_PRESETS.piano).toBeDefined()
      expect(ADSR_PRESETS.piano.attack).toBeLessThan(0.05)
      expect(ADSR_PRESETS.piano.sustain).toBeGreaterThan(0)
    })

    it('should have organ preset with high sustain', () => {
      expect(ADSR_PRESETS.organ).toBeDefined()
      expect(ADSR_PRESETS.organ.sustain).toBeGreaterThan(0.8)
    })

    it('should have brass preset', () => {
      expect(ADSR_PRESETS.brass).toBeDefined()
      expect(ADSR_PRESETS.brass.attack).toBeGreaterThan(0.05)
    })

    it('should have default preset matching DEFAULT_ADSR', () => {
      expect(ADSR_PRESETS.default).toEqual(DEFAULT_ADSR)
    })

    it('should have all presets with valid ADSR structure', () => {
      Object.values(ADSR_PRESETS).forEach(preset => {
        expect(preset).toHaveProperty('attack')
        expect(preset).toHaveProperty('decay')
        expect(preset).toHaveProperty('sustain')
        expect(preset).toHaveProperty('release')
        
        expect(preset.attack).toBeGreaterThanOrEqual(0)
        expect(preset.decay).toBeGreaterThanOrEqual(0)
        expect(preset.sustain).toBeGreaterThanOrEqual(0)
        expect(preset.sustain).toBeLessThanOrEqual(1)
        expect(preset.release).toBeGreaterThanOrEqual(0)
      })
    })
  })
})
