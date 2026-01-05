/**
 * Sound Bank Manager
 * Hot swaps instrument banks without changing the visual system
 */

import * as Tone from 'tone'
import { SoundBank, SoundBankId, createSoundBank } from './soundBanks'

export class SoundBankManager {
  private destination: Tone.ToneAudioNode | null = null
  private current: SoundBank | null = null
  private currentId: SoundBankId | null = null

  initialize(destination: Tone.ToneAudioNode): void {
    this.destination = destination
  }

  getCurrentId(): SoundBankId | null {
    return this.currentId
  }

  async setBank(id: SoundBankId): Promise<void> {
    if (!this.destination) {
      throw new Error('SoundBankManager not initialized')
    }
    if (this.currentId === id && this.current) {
      return
    }

    if (this.current) {
      this.current.dispose()
      this.current = null
      this.currentId = null
    }

    const bank = createSoundBank(id)
    bank.initialize(this.destination)
    this.current = bank
    this.currentId = id
  }

  triggerAttack(frequency: number, time: number, velocity: number): void {
    if (!this.current) {
      return
    }
    this.current.triggerAttack(frequency, time, velocity)
  }

  triggerRelease(frequency: number, time: number): void {
    if (!this.current) {
      return
    }
    this.current.triggerRelease(frequency, time)
  }

  releaseAll(): void {
    if (!this.current) {
      return
    }
    this.current.releaseAll()
  }

  dispose(): void {
    if (this.current) {
      this.current.dispose()
      this.current = null
      this.currentId = null
    }
    this.destination = null
  }
}
