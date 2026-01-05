/**
 * Sound Banks
 * Defines available instrument banks and Tone-based implementations
 */

import * as Tone from 'tone'

export type SoundBankId =
  | 'synth'
  | 'piano'
  | 'strings'
  | 'pad'
  | 'bass'
  | 'pluck'
  | 'ambient'
  | 'percussive'
  | 'voice'

export interface SoundBank {
  id: SoundBankId
  name: string
  initialize(destination: Tone.ToneAudioNode): void
  triggerAttack(frequency: number, time: number, velocity: number): void
  triggerRelease(frequency: number, time: number): void
  releaseAll(): void
  setParam(param: string, value: number): void
  dispose(): void
}

interface ToneBankConfig {
  id: SoundBankId
  name: string
  volumeDb: number
  options: Tone.PolySynthOptions
}

class TonePolyBank implements SoundBank {
  id: SoundBankId
  name: string
  private config: ToneBankConfig
  private synth: Tone.PolySynth | null = null

  constructor(config: ToneBankConfig) {
    this.id = config.id
    this.name = config.name
    this.config = config
  }

  initialize(destination: Tone.ToneAudioNode): void {
    this.synth = new Tone.PolySynth(Tone.Synth, this.config.options)
    this.synth.maxPolyphony = 24
    this.synth.volume.value = this.config.volumeDb
    this.synth.connect(destination)
  }

  triggerAttack(frequency: number, time: number, velocity: number): void {
    if (!this.synth) {
      return
    }
    this.synth.triggerAttack(frequency, time, velocity)
  }

  triggerRelease(frequency: number, time: number): void {
    if (!this.synth) {
      return
    }
    this.synth.triggerRelease(frequency, time)
  }

  releaseAll(): void {
    if (!this.synth) {
      return
    }
    this.synth.releaseAll()
  }

  setParam(param: string, value: number): void {
    if (!this.synth) {
      return
    }
    if (param === 'volume') {
      this.synth.volume.value = value
    }
  }

  dispose(): void {
    if (this.synth) {
      this.synth.dispose()
      this.synth = null
    }
  }
}

export const SOUND_BANK_LABELS: Record<SoundBankId, string> = {
  synth: 'Analog Synth',
  piano: 'Soft Piano',
  strings: 'Warm Strings',
  pad: 'Ethereal Pad',
  bass: 'Deep Bass',
  pluck: 'Glass Pluck',
  ambient: 'Ambient Drift',
  percussive: 'Percussive',
  voice: 'Vox Pad'
}

export function createSoundBank(id: SoundBankId): SoundBank {
  switch (id) {
    case 'piano':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -6,
        options: {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.005, decay: 0.3, sustain: 0.2, release: 0.8 }
        }
      })
    case 'strings':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -8,
        options: {
          oscillator: { type: 'sine' },
          envelope: { attack: 0.6, decay: 0.4, sustain: 0.8, release: 1.8 }
        }
      })
    case 'pad':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -10,
        options: {
          oscillator: { type: 'triangle' },
          envelope: { attack: 1.2, decay: 0.6, sustain: 0.85, release: 2.6 }
        }
      })
    case 'bass':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -5,
        options: {
          oscillator: { type: 'square' },
          envelope: { attack: 0.02, decay: 0.15, sustain: 0.5, release: 0.5 }
        }
      })
    case 'pluck':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -6,
        options: {
          oscillator: { type: 'sawtooth' },
          envelope: { attack: 0.001, decay: 0.12, sustain: 0.0, release: 0.25 }
        }
      })
    case 'ambient':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -12,
        options: {
          oscillator: { type: 'sine' },
          envelope: { attack: 1.6, decay: 0.8, sustain: 0.9, release: 3.2 }
        }
      })
    case 'percussive':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -4,
        options: {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.001, decay: 0.08, sustain: 0.0, release: 0.12 }
        }
      })
    case 'voice':
      return new TonePolyBank({
        id,
        name: SOUND_BANK_LABELS[id],
        volumeDb: -9,
        options: {
          oscillator: { type: 'sine' },
          envelope: { attack: 0.2, decay: 0.3, sustain: 0.7, release: 1.6 }
        }
      })
    case 'synth':
    default:
      return new TonePolyBank({
        id: 'synth',
        name: SOUND_BANK_LABELS.synth,
        volumeDb: -6,
        options: {
          oscillator: { type: 'sawtooth' },
          envelope: { attack: 0.01, decay: 0.15, sustain: 0.45, release: 0.9 }
        }
      })
  }
}
