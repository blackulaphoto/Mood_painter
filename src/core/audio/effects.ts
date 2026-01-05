/**
 * ADSR Envelope Effects
 * Create and configure ADSR envelopes and audio effects for Tone.js
 */

import * as Tone from 'tone'
import { ADSREnvelope } from '../../types/audio'
import { DEFAULT_ADSR } from '../../utils/constants'

/**
 * Create ADSR envelope for amplitude control
 * ADSR = Attack, Decay, Sustain, Release
 */
export function createADSREnvelope(config: ADSREnvelope = DEFAULT_ADSR): Tone.AmplitudeEnvelope {
  return new Tone.AmplitudeEnvelope({
    attack: config.attack,
    decay: config.decay,
    sustain: config.sustain,
    release: config.release
  })
}

/**
 * Create low-pass filter for tone shaping
 * @param cutoff - Cutoff frequency in Hz (20-20000)
 * @param resonance - Filter resonance/Q factor (0.1-30)
 */
export function createFilter(cutoff: number = 2000, resonance: number = 1): Tone.Filter {
  return new Tone.Filter({
    frequency: cutoff,
    type: 'lowpass',
    Q: resonance
  })
}

/**
 * Create reverb effect for spatial depth
 * @param wetAmount - Wet/dry mix (0-1, where 1 is 100% wet)
 * @param decayTime - Reverb decay time in seconds
 */
export function createReverb(wetAmount: number = 0.3, decayTime: number = 2.5): Tone.Reverb {
  return new Tone.Reverb({
    decay: decayTime,
    wet: wetAmount
  })
}

/**
 * Create master volume control
 * @param volumeDb - Volume in decibels (-60 to 0)
 */
export function createVolume(volumeDb: number = 0): Tone.Volume {
  return new Tone.Volume(volumeDb)
}

/**
 * Convert linear gain (0-1) to decibels
 * @param gain - Linear gain value (0-1)
 * @returns Decibels (-60 to 0)
 */
export function gainToDb(gain: number): number {
  if (gain <= 0) return -60
  if (gain >= 1) return 0
  return Tone.gainToDb(gain)
}

/**
 * Convert decibels to linear gain (0-1)
 * @param db - Decibels (-60 to 0)
 * @returns Linear gain (0-1)
 */
export function dbToGain(db: number): number {
  if (db <= -60) return 0
  if (db >= 0) return 1
  return Tone.dbToGain(db)
}

/**
 * Preset ADSR configurations for different moods
 */
export const ADSR_PRESETS: Record<string, ADSREnvelope> = {
  // Short, percussive attack
  pluck: {
    attack: 0.001,
    decay: 0.1,
    sustain: 0.0,
    release: 0.1
  },
  
  // Soft, pad-like
  pad: {
    attack: 0.5,
    decay: 0.3,
    sustain: 0.7,
    release: 1.5
  },
  
  // Piano-like
  piano: {
    attack: 0.01,
    decay: 0.2,
    sustain: 0.3,
    release: 0.5
  },
  
  // Organ-like (sustained)
  organ: {
    attack: 0.01,
    decay: 0.01,
    sustain: 0.9,
    release: 0.2
  },
  
  // Brass-like
  brass: {
    attack: 0.1,
    decay: 0.1,
    sustain: 0.8,
    release: 0.3
  },
  
  // Default balanced
  default: DEFAULT_ADSR
}
