/**
 * Voice Pool
 * Manages polyphony by allocating and releasing synth voices
 * Prevents exceeding max simultaneous note limit
 */

import * as Tone from 'tone'
import { Voice } from '../../types/audio'
import { POLYPHONY_VOICES } from '../../utils/constants'

interface VoiceInstance extends Voice {
  synth: Tone.PolySynth
  activeNotes: Set<string> // Track which notes this voice is playing
}

export class VoicePool {
  private voices: VoiceInstance[]
  private maxVoices: number

  constructor(voiceCount: number = POLYPHONY_VOICES) {
    this.maxVoices = voiceCount
    this.voices = []
    
    // Create voice pool
    for (let i = 0; i < voiceCount; i++) {
      this.voices.push({
        id: `voice_${i}`,
        inUse: false,
        synth: new Tone.PolySynth(Tone.Synth),
        activeNotes: new Set()
      })
    }
  }

  /**
   * Allocate a voice for playing a note
   * Returns null if all voices are in use
   */
  allocate(): VoiceInstance | null {
    const available = this.voices.find(v => !v.inUse)
    
    if (available) {
      available.inUse = true
      return available
    }
    
    return null
  }

  /**
   * Get a specific voice by ID
   */
  getVoice(voiceId: string): VoiceInstance | null {
    return this.voices.find(v => v.id === voiceId) || null
  }

  /**
   * Release a voice back to the pool
   */
  release(voiceId: string): boolean {
    const voice = this.voices.find(v => v.id === voiceId)
    
    if (voice) {
      voice.inUse = false
      voice.activeNotes.clear()
      return true
    }
    
    return false
  }

  /**
   * Release all voices
   */
  releaseAll(): void {
    this.voices.forEach(voice => {
      voice.inUse = false
      voice.activeNotes.clear()
    })
  }

  /**
   * Get number of available voices
   */
  getAvailableCount(): number {
    return this.voices.filter(v => !v.inUse).length
  }

  /**
   * Get number of voices in use
   */
  getInUseCount(): number {
    return this.voices.filter(v => v.inUse).length
  }

  /**
   * Check if pool is exhausted (all voices in use)
   */
  isExhausted(): boolean {
    return this.getAvailableCount() === 0
  }

  /**
   * Get total voice count
   */
  getTotalCount(): number {
    return this.maxVoices
  }

  /**
   * Add note to voice's active notes tracking
   */
  addNoteToVoice(voiceId: string, note: string): void {
    const voice = this.getVoice(voiceId)
    if (voice) {
      voice.activeNotes.add(note)
    }
  }

  /**
   * Remove note from voice's active notes tracking
   */
  removeNoteFromVoice(voiceId: string, note: string): void {
    const voice = this.getVoice(voiceId)
    if (voice) {
      voice.activeNotes.delete(note)
      
      // If no more notes, release the voice
      if (voice.activeNotes.size === 0) {
        this.release(voiceId)
      }
    }
  }

  /**
   * Get voice statistics
   */
  getStats(): {
    total: number
    available: number
    inUse: number
    exhausted: boolean
  } {
    return {
      total: this.getTotalCount(),
      available: this.getAvailableCount(),
      inUse: this.getInUseCount(),
      exhausted: this.isExhausted()
    }
  }

  /**
   * Connect all voices to a destination
   */
  connectAll(destination: Tone.ToneAudioNode): void {
    this.voices.forEach(voice => {
      voice.synth.connect(destination)
    })
  }

  /**
   * Disconnect all voices
   */
  disconnectAll(): void {
    this.voices.forEach(voice => {
      voice.synth.disconnect()
    })
  }

  /**
   * Dispose of all voices (cleanup)
   */
  dispose(): void {
    this.voices.forEach(voice => {
      voice.synth.dispose()
    })
    this.voices = []
  }
}
