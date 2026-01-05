/**
 * Audio Engine
 * Orchestrates the complete audio system:
 * - Polyphonic synthesis
 * - ADSR envelopes
 * - Effects (filter, reverb)
 * High-level API for playing notes and controlling audio
 */

import * as Tone from 'tone'
import { NoteName, Octave, ADSREnvelope } from '../../types/audio'
import { SoundBankManager } from './SoundBankManager'
import { SoundBankId } from './soundBanks'
import { WavetableLoader } from './WavetableLoader'
import {
  createFilter,
  createReverb,
  createVolume,
  gainToDb
} from './effects'
import { noteToFrequency } from '../../utils/noteMapping'
import { DEFAULT_REVERB } from '../../utils/constants'

export interface AudioEngineConfig {
  polyphony?: number
  reverb?: number
  volume?: number
  adsr?: ADSREnvelope
  soundBank?: SoundBankId
}

export interface ActiveNote {
  note: NoteName
  octave: Octave
  frequency: number
  startTime: number
}

export class AudioEngine {
  private bankManager: SoundBankManager
  private wavetableLoader: WavetableLoader
  private filter: Tone.Filter | null
  private reverb: Tone.Reverb | null
  private volume: Tone.Volume | null
  private activeNotes: Map<string, ActiveNote>
  private noteReleaseTimers: Map<string, ReturnType<typeof setTimeout>>
  private initialized: boolean
  private config: AudioEngineConfig

  constructor(config: AudioEngineConfig = {}) {
    this.config = config
    this.bankManager = new SoundBankManager()
    this.wavetableLoader = new WavetableLoader()
    this.activeNotes = new Map()
    this.noteReleaseTimers = new Map()
    this.initialized = false

    // Effects chain created during initialize
    this.filter = null
    this.reverb = null
    this.volume = null

    // Connect effects chain: filter → reverb → volume → destination
  }

  /**
   * Initialize audio engine (required before playing)
   * Must be called in response to user interaction (browser requirement)
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return
    }

    // Start Tone.js audio context
    await Tone.start()

    if (!this.filter || !this.reverb || !this.volume) {
      this.filter = createFilter()
      this.reverb = createReverb(this.config.reverb || DEFAULT_REVERB)
      this.volume = createVolume(gainToDb(this.config.volume || 1.0))

      this.filter.connect(this.reverb)
      this.reverb.connect(this.volume)
      this.volume.toDestination()

      await this.reverb.generate()
    }

    // Initialize sound bank manager AFTER Tone.start()
    if (!this.filter) {
      throw new Error('Audio effects not initialized')
    }
    this.bankManager.initialize(this.filter)
    await this.bankManager.setBank(this.config.soundBank || 'synth')

    // Load default wavetables
    await this.wavetableLoader.loadDefaults()

    this.initialized = true
  }

  /**
   * Check if engine is initialized
   */
  isInitialized(): boolean {
    return this.initialized
  }

  /**
   * Play a note
   * @param note - Note name (C, C#, D, etc.)
   * @param octave - Octave number (0-8)
   * @param velocity - Note velocity (0-1)
   * @returns Voice ID if successful, null if failed
   */
  playNote(note: NoteName, octave: Octave, velocity: number = 0.8): string | null {
    if (!this.initialized) {
      console.warn('AudioEngine not initialized. Call initialize() first.')
      return null
    }

    // Calculate frequency
    const frequency = noteToFrequency(note, octave)

    // Play note on the polyphonic synth
    const now = Tone.now()
    this.bankManager.triggerAttack(frequency, now, velocity)

    // Track active note
    const noteKey = `${note}${octave}`
    const activeNote: ActiveNote = {
      note,
      octave,
      frequency,
      startTime: now
    }
    this.activeNotes.set(noteKey, activeNote)
    this.scheduleAutoRelease(noteKey, activeNote.frequency)

    return noteKey
  }

  /**
   * Stop a note
   * @param note - Note name
   * @param octave - Octave number
   */
  stopNote(note: NoteName, octave: Octave): void {
    const noteKey = `${note}${octave}`
    const activeNote = this.activeNotes.get(noteKey)

    if (!activeNote) {
      return
    }

    this.clearAutoRelease(noteKey)

    // Trigger release
    const now = Tone.now()
    this.bankManager.triggerRelease(activeNote.frequency, now)

    // Remove from tracking
    this.activeNotes.delete(noteKey)
  }

  /**
   * Stop all notes immediately
   */
  stopAll(): void {
    this.bankManager.releaseAll()
    this.activeNotes.clear()
    this.noteReleaseTimers.forEach(timer => clearTimeout(timer))
    this.noteReleaseTimers.clear()
  }

  /**
   * Set active sound bank
   */
  async setSoundBank(bankId: SoundBankId): Promise<void> {
    await this.bankManager.setBank(bankId)
  }

  /**
   * Set reverb amount
   * @param amount - Wet/dry mix (0-1)
   */
  setReverb(amount: number): void {
    if (!this.reverb) {
      return
    }
    this.reverb.wet.value = Math.max(0, Math.min(1, amount))
  }

  /**
   * Set filter cutoff frequency
   * @param frequency - Cutoff in Hz (20-20000)
   */
  setFilterCutoff(frequency: number): void {
    if (!this.filter) {
      return
    }
    this.filter.frequency.value = Math.max(20, Math.min(20000, frequency))
  }

  /**
   * Set filter resonance
   * @param resonance - Q factor (0.1-30)
   */
  setFilterResonance(resonance: number): void {
    if (!this.filter) {
      return
    }
    this.filter.Q.value = Math.max(0.1, Math.min(30, resonance))
  }

  /**
   * Set master volume
   * @param level - Volume level (0-1)
   */
  setVolume(level: number): void {
    if (!this.volume) {
      return
    }
    const db = gainToDb(Math.max(0, Math.min(1, level)))
    this.volume.volume.value = db
  }

  /**
   * Get current volume level (0-1)
   */
  getVolume(): number {
    if (!this.volume) {
      return 0
    }
    return Tone.dbToGain(this.volume.volume.value)
  }

  /**
   * Get audio engine statistics
   */
  getStats(): {
    initialized: boolean
    activeNotes: number
    wavetables: {
      loaded: number
      names: string[]
    }
  } {
    return {
      initialized: this.initialized,
      activeNotes: this.activeNotes.size,
      wavetables: {
        loaded: this.wavetableLoader.getLoadedCount(),
        names: this.wavetableLoader.getLoadedNames()
      }
    }
  }

  /**
   * Get list of currently playing notes
   */
  getActiveNotes(): ActiveNote[] {
    return Array.from(this.activeNotes.values())
  }

  /**
   * Check if a specific note is currently playing
   */
  isNotePlaying(note: NoteName, octave: Octave): boolean {
    const noteKey = `${note}${octave}`
    return this.activeNotes.has(noteKey)
  }

  private scheduleAutoRelease(noteKey: string, frequency: number): void {
    this.clearAutoRelease(noteKey)

    const timer = setTimeout(() => {
      if (!this.activeNotes.has(noteKey)) {
        return
      }
      this.bankManager.triggerRelease(frequency, Tone.now())
      this.activeNotes.delete(noteKey)
      this.noteReleaseTimers.delete(noteKey)
    }, 2500)

    this.noteReleaseTimers.set(noteKey, timer)
  }

  private clearAutoRelease(noteKey: string): void {
    const timer = this.noteReleaseTimers.get(noteKey)
    if (timer) {
      clearTimeout(timer)
      this.noteReleaseTimers.delete(noteKey)
    }
  }

  /**
   * Dispose of audio engine (cleanup)
   */
  dispose(): void {
    this.stopAll()
    this.bankManager.dispose()
    this.wavetableLoader.clear()
    if (this.filter) {
      this.filter.dispose()
      this.filter = null
    }
    if (this.reverb) {
      this.reverb.dispose()
      this.reverb = null
    }
    if (this.volume) {
      this.volume.dispose()
      this.volume = null
    }
    this.initialized = false
  }
}
