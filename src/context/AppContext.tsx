/**
 * App Context
 * Global state management for Mood Painter
 * Provides audio engine, particle system, palette manager, and settings
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { AudioEngine } from '../core/audio/AudioEngine'
import { ParticleSystem } from '../core/visual/ParticleSystem'
import { PaletteManager } from '../core/palette/PaletteManager'
import { ColorMapper } from '../core/visual/ColorMapper'
import { NoteName, Octave } from '../types/audio'
import { SavedPalette } from '../types/palette'
import { ColorMode } from '../utils/colorMapping'
import { SoundBankId } from '../core/audio/soundBanks'

interface AppSettings {
  reverb: number
  volume: number
  filterCutoff: number
  particleCount: number
  colorMode: ColorMode
  soundBank: SoundBankId
}

interface AppContextType {
  // Core systems
  audioEngine: AudioEngine | null
  particleSystem: ParticleSystem | null
  paletteManager: PaletteManager | null
  paletteVersion: number
  
  // Initialization state
  initialized: boolean
  initializing: boolean
  initError: string | null
  
  // Settings
  settings: AppSettings
  updateSettings: (settings: Partial<AppSettings>) => void
  
  // Actions
  initialize: () => Promise<void>
  playNote: (note: NoteName, octave: Octave, velocity: number) => void
  stopNote: (note: NoteName, octave: Octave) => void
  clearPalette: () => void
  savePalette: (name: string, emotion: string) => Promise<string>
  loadPalette: (id: string) => Promise<void>
  deletePalette: (id: string) => Promise<boolean>
  getAllPalettes: () => Promise<SavedPalette[]>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const DEFAULT_SETTINGS: AppSettings = {
  reverb: 0.3,
  volume: 0.8,
  filterCutoff: 2000,
  particleCount: 80,
  colorMode: 'shimmer',
  soundBank: 'synth'
}

export function AppProvider({ children }: { children: ReactNode }) {
  // Core systems (initialized once)
  const [audioEngine] = useState(() => new AudioEngine())
  const [particleSystem] = useState(() => new ParticleSystem())
  const [colorMapper] = useState(() => new ColorMapper())
  const [paletteManager] = useState(() => new PaletteManager(colorMapper))
  
  // State
  const [initialized, setInitialized] = useState(false)
  const [initializing, setInitializing] = useState(false)
  const [initError, setInitError] = useState<string | null>(null)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [paletteVersion, setPaletteVersion] = useState(0)

  // Initialize audio engine (must be called on user interaction)
  const initialize = async () => {
    if (initialized || initializing) {
      return
    }

    setInitializing(true)
    setInitError(null)

    try {
      await audioEngine.initialize()
      
      // Apply initial settings
      audioEngine.setReverb(settings.reverb)
      audioEngine.setVolume(settings.volume)
      audioEngine.setFilterCutoff(settings.filterCutoff)
      colorMapper.setColorMode(settings.colorMode)
      await audioEngine.setSoundBank(settings.soundBank)
      
      setInitialized(true)
    } catch (error) {
      setInitError(error instanceof Error ? error.message : 'Failed to initialize audio')
      throw error
    } finally {
      setInitializing(false)
    }
  }

  // Play note
  const playNote = (note: NoteName, octave: Octave, velocity: number) => {
    if (!initialized) {
      console.warn('Audio engine not initialized')
      return
    }

    // Play audio
    const voiceId = audioEngine.playNote(note, octave, velocity)
    if (!voiceId) {
      console.warn('Failed to play note')
      return
    }

    // Add to palette (tracks unique notes)
    const addedToPalette = paletteManager.addNote(note, octave, velocity)

    // ALWAYS emit particles when a note is played
    const palette = paletteManager.getPalette()
    let entry = palette.find(e => e.note === note)

    // If note not in palette yet, generate its color
    if (!entry) {
      entry = {
        id: `${note}${octave}`,
        note,
        octave,
        color: colorMapper.noteToColor(note, velocity, 0.6)
      }
    }

    // Emit particles every time
    particleSystem.emit({
      color: entry.color,
      count: settings.particleCount,
      spread: 2.4,
      speed: 1.4
    })

    if (addedToPalette) {
      setPaletteVersion(prev => prev + 1)
    }
  }

  // Stop note
  const stopNote = (note: NoteName, octave: Octave) => {
    if (!initialized) {
      return
    }

    audioEngine.stopNote(note, octave)
  }

  // Clear current palette
  const clearPalette = () => {
    paletteManager.clear()
    particleSystem.clear()
    setPaletteVersion(prev => prev + 1)
  }

  // Save current palette
  const savePalette = async (name: string, emotion: string): Promise<string> => {
    return await paletteManager.save(name, emotion)
  }

  // Load saved palette
  const loadPalette = async (id: string): Promise<void> => {
    await paletteManager.load(id)
    particleSystem.clear()
    setPaletteVersion(prev => prev + 1)
  }

  // Delete saved palette
  const deletePalette = async (id: string): Promise<boolean> => {
    return await paletteManager.delete(id)
  }

  // Get all saved palettes
  const getAllPalettes = async (): Promise<SavedPalette[]> => {
    return await paletteManager.getAllSaved()
  }

  // Update settings
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings }
      
      // Apply audio settings immediately if initialized
      if (initialized) {
        if (newSettings.reverb !== undefined) {
          audioEngine.setReverb(newSettings.reverb)
        }
        if (newSettings.volume !== undefined) {
          audioEngine.setVolume(newSettings.volume)
        }
        if (newSettings.filterCutoff !== undefined) {
          audioEngine.setFilterCutoff(newSettings.filterCutoff)
        }
        if (newSettings.colorMode !== undefined) {
          colorMapper.setColorMode(newSettings.colorMode)
        }
        if (newSettings.soundBank !== undefined) {
          audioEngine.setSoundBank(newSettings.soundBank)
        }
      }
      
      return updated
    })
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioEngine.dispose()
      particleSystem.dispose()
    }
  }, [audioEngine, particleSystem])

  const value: AppContextType = {
    audioEngine,
    particleSystem,
    paletteManager,
    paletteVersion,
    initialized,
    initializing,
    initError,
    settings,
    updateSettings,
    initialize,
    playNote,
    stopNote,
    clearPalette,
    savePalette,
    loadPalette,
    deletePalette,
    getAllPalettes
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// Custom hook to use app context
export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
