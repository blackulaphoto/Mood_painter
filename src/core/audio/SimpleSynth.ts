/**
 * SimpleSynth - A straightforward polyphonic synthesizer wrapper
 * Eliminates voice pool complexity since Tone.PolySynth handles polyphony internally
 */

import * as Tone from 'tone'

export class SimpleSynth {
  private synth: Tone.PolySynth | null = null

  /**
   * Initialize the synth (must be called after Tone.start())
   */
  initialize(destination: Tone.ToneAudioNode): void {
    this.synth = new Tone.PolySynth(Tone.Synth, {
      volume: 0,
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1.5
      }
    })

    this.synth.maxPolyphony = 24
    this.synth.connect(destination)
  }

  /**
   * Play a note
   */
  triggerAttack(frequency: number, time: number, velocity: number): void {
    if (!this.synth) {
      console.warn('Synth not initialized')
      return
    }
    this.synth.triggerAttack(frequency, time, velocity)
  }

  /**
   * Release a note
   */
  triggerRelease(frequency: number, time: number): void {
    if (!this.synth) {
      console.warn('Synth not initialized')
      return
    }
    this.synth.triggerRelease(frequency, time)
  }

  /**
   * Release all notes
   */
  releaseAll(): void {
    if (!this.synth) {
      return
    }
    this.synth.releaseAll()
  }

  /**
   * Check if initialized
   */
  isInitialized(): boolean {
    return this.synth !== null
  }

  /**
   * Dispose
   */
  dispose(): void {
    if (this.synth) {
      this.synth.dispose()
      this.synth = null
    }
  }
}
