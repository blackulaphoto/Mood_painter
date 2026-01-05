/**
 * Wavetable Loader
 * Load and manage wavetable audio files for synthesis
 */

import * as Tone from 'tone'

export interface WavetableConfig {
  name: string
  url: string
  baseNote?: string // MIDI note the sample is tuned to (default: C4)
}

export interface LoadedWavetable {
  name: string
  buffer: Tone.ToneAudioBuffer
  baseNote: string
}

/**
 * Predefined wavetable configurations
 * These are high-quality waveforms for synthesis
 * Note: Currently empty as we're using Tone.js built-in oscillators
 */
export const DEFAULT_WAVETABLES: WavetableConfig[] = []

export class WavetableLoader {
  private wavetables: Map<string, LoadedWavetable>
  private loading: Map<string, Promise<LoadedWavetable>>

  constructor() {
    this.wavetables = new Map()
    this.loading = new Map()
  }

  /**
   * Load a single wavetable from URL
   * @param config - Wavetable configuration
   * @returns Promise that resolves to loaded wavetable
   */
  async load(config: WavetableConfig): Promise<LoadedWavetable> {
    // Check if already loaded
    if (this.wavetables.has(config.name)) {
      return this.wavetables.get(config.name)!
    }

    // Check if currently loading
    if (this.loading.has(config.name)) {
      return this.loading.get(config.name)!
    }

    // Start loading
    const loadPromise = this._loadWavetable(config)
    this.loading.set(config.name, loadPromise)

    try {
      const loaded = await loadPromise
      this.wavetables.set(config.name, loaded)
      this.loading.delete(config.name)
      return loaded
    } catch (error) {
      this.loading.delete(config.name)
      throw error
    }
  }

  /**
   * Load multiple wavetables
   * @param configs - Array of wavetable configurations
   * @returns Promise that resolves to array of loaded wavetables
   */
  async loadAll(configs: WavetableConfig[]): Promise<LoadedWavetable[]> {
    return Promise.all(configs.map(config => this.load(config)))
  }

  /**
   * Load default wavetables
   */
  async loadDefaults(): Promise<LoadedWavetable[]> {
    return this.loadAll(DEFAULT_WAVETABLES)
  }

  /**
   * Get a loaded wavetable by name
   * @param name - Wavetable name
   * @returns Loaded wavetable or null if not found
   */
  get(name: string): LoadedWavetable | null {
    return this.wavetables.get(name) || null
  }

  /**
   * Check if a wavetable is loaded
   */
  isLoaded(name: string): boolean {
    return this.wavetables.has(name)
  }

  /**
   * Check if a wavetable is currently loading
   */
  isLoading(name: string): boolean {
    return this.loading.has(name)
  }

  /**
   * Get list of loaded wavetable names
   */
  getLoadedNames(): string[] {
    return Array.from(this.wavetables.keys())
  }

  /**
   * Get count of loaded wavetables
   */
  getLoadedCount(): number {
    return this.wavetables.size
  }

  /**
   * Clear all loaded wavetables
   */
  clear(): void {
    this.wavetables.forEach(wt => {
      wt.buffer.dispose()
    })
    this.wavetables.clear()
    this.loading.clear()
  }

  /**
   * Internal: Load wavetable from URL
   */
  private async _loadWavetable(config: WavetableConfig): Promise<LoadedWavetable> {
    try {
      const buffer = new Tone.ToneAudioBuffer(config.url, () => {
        // onload callback - buffer is ready
      }, (error) => {
        // onerror callback
        throw new Error(`Failed to load wavetable: ${config.name} - ${error}`)
      })

      // Wait for buffer to load
      await new Promise<void>((resolve) => {
        const checkLoaded = () => {
          if (buffer.loaded) {
            resolve()
          } else {
            setTimeout(checkLoaded, 10)
          }
        }
        buffer.onload = () => resolve()
        checkLoaded()
      })

      return {
        name: config.name,
        buffer,
        baseNote: config.baseNote || 'C4'
      }
    } catch (error) {
      throw new Error(`Failed to load wavetable ${config.name}: ${error}`)
    }
  }

  /**
   * Create a sampler from loaded wavetable
   * @param name - Wavetable name
   * @returns Tone.Sampler instance
   */
  createSampler(name: string): Tone.Sampler | null {
    const wavetable = this.get(name)
    
    if (!wavetable) {
      return null
    }

    return new Tone.Sampler({
      urls: {
        [wavetable.baseNote]: wavetable.buffer
      },
      release: 1,
      baseUrl: ''
    })
  }

  /**
   * Get loading progress
   * @returns Object with total, loaded, and loading counts
   */
  getProgress(): {
    total: number
    loaded: number
    loading: number
    complete: boolean
  } {
    const total = this.wavetables.size + this.loading.size
    const loaded = this.wavetables.size
    const loading = this.loading.size

    return {
      total,
      loaded,
      loading,
      complete: loading === 0 && loaded > 0
    }
  }
}

/**
 * Global wavetable loader instance
 */
export const wavetableLoader = new WavetableLoader()
