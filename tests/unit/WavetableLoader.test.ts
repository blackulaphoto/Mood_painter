import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { WavetableLoader, DEFAULT_WAVETABLES, WavetableConfig } from '../../src/core/audio/WavetableLoader'

describe('T10: Wavetable Loader', () => {
  let loader: WavetableLoader

  beforeEach(() => {
    loader = new WavetableLoader()
  })

  afterEach(() => {
    loader.clear()
  })

  describe('constructor', () => {
    it('should initialize with empty state', () => {
      expect(loader.getLoadedCount()).toBe(0)
      expect(loader.getLoadedNames()).toHaveLength(0)
    })
  })

  describe('load', () => {
    it('should load a wavetable from config', async () => {
      const config: WavetableConfig = {
        name: 'test',
        url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
        baseNote: 'C4'
      }

      const loaded = await loader.load(config)

      expect(loaded).toBeDefined()
      expect(loaded.name).toBe('test')
      expect(loaded.baseNote).toBe('C4')
      expect(loaded.buffer).toBeDefined()
    })

    it('should use default base note if not specified', async () => {
      const config: WavetableConfig = {
        name: 'test',
        url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
      }

      const loaded = await loader.load(config)
      expect(loaded.baseNote).toBe('C4')
    })

    it('should store loaded wavetable', async () => {
      const config = DEFAULT_WAVETABLES[0]
      await loader.load(config)

      expect(loader.isLoaded('sine')).toBe(true)
      expect(loader.getLoadedCount()).toBe(1)
    })

    it('should not reload already loaded wavetable', async () => {
      const config = DEFAULT_WAVETABLES[0]
      
      const loaded1 = await loader.load(config)
      const loaded2 = await loader.load(config)

      expect(loaded1).toBe(loaded2) // Same instance
      expect(loader.getLoadedCount()).toBe(1)
    })

    it('should handle concurrent loads of same wavetable', async () => {
      const config = DEFAULT_WAVETABLES[0]

      // Start multiple loads simultaneously
      const [loaded1, loaded2, loaded3] = await Promise.all([
        loader.load(config),
        loader.load(config),
        loader.load(config)
      ])

      expect(loaded1).toBe(loaded2)
      expect(loaded2).toBe(loaded3)
      expect(loader.getLoadedCount()).toBe(1)
    })
  })

  describe('loadAll', () => {
    it('should load multiple wavetables', async () => {
      const configs: WavetableConfig[] = [
        {
          name: 'wt1',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        },
        {
          name: 'wt2',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        }
      ]

      const loaded = await loader.loadAll(configs)

      expect(loaded).toHaveLength(2)
      expect(loader.getLoadedCount()).toBe(2)
      expect(loader.isLoaded('wt1')).toBe(true)
      expect(loader.isLoaded('wt2')).toBe(true)
    })

    it('should return empty array for empty input', async () => {
      const loaded = await loader.loadAll([])
      expect(loaded).toHaveLength(0)
    })
  })

  describe('loadDefaults', () => {
    it('should load default wavetables', async () => {
      const loaded = await loader.loadDefaults()

      expect(loaded.length).toBeGreaterThan(0)
      expect(loader.getLoadedCount()).toBeGreaterThan(0)
    })

    it('should load sine wavetable by default', async () => {
      await loader.loadDefaults()

      expect(loader.isLoaded('sine')).toBe(true)
    })
  })

  describe('get', () => {
    it('should retrieve loaded wavetable by name', async () => {
      await loader.loadDefaults()
      
      const wavetable = loader.get('sine')
      expect(wavetable).not.toBeNull()
      expect(wavetable!.name).toBe('sine')
    })

    it('should return null for non-existent wavetable', () => {
      const wavetable = loader.get('non-existent')
      expect(wavetable).toBeNull()
    })

    it('should return null before loading', () => {
      const wavetable = loader.get('sine')
      expect(wavetable).toBeNull()
    })
  })

  describe('isLoaded', () => {
    it('should return false for unloaded wavetable', () => {
      expect(loader.isLoaded('test')).toBe(false)
    })

    it('should return true for loaded wavetable', async () => {
      await loader.loadDefaults()
      expect(loader.isLoaded('sine')).toBe(true)
    })
  })

  describe('isLoading', () => {
    it('should return true during loading', async () => {
      const config = DEFAULT_WAVETABLES[0]
      
      const loadPromise = loader.load(config)
      expect(loader.isLoading('sine')).toBe(true)
      
      await loadPromise
      expect(loader.isLoading('sine')).toBe(false)
    })

    it('should return false for completed load', async () => {
      await loader.loadDefaults()
      expect(loader.isLoading('sine')).toBe(false)
    })
  })

  describe('getLoadedNames', () => {
    it('should return empty array initially', () => {
      expect(loader.getLoadedNames()).toHaveLength(0)
    })

    it('should return names of loaded wavetables', async () => {
      await loader.loadDefaults()
      
      const names = loader.getLoadedNames()
      expect(names).toContain('sine')
    })

    it('should return all loaded names', async () => {
      const configs: WavetableConfig[] = [
        {
          name: 'wt1',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        },
        {
          name: 'wt2',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        }
      ]

      await loader.loadAll(configs)
      
      const names = loader.getLoadedNames()
      expect(names).toContain('wt1')
      expect(names).toContain('wt2')
      expect(names).toHaveLength(2)
    })
  })

  describe('getLoadedCount', () => {
    it('should return 0 initially', () => {
      expect(loader.getLoadedCount()).toBe(0)
    })

    it('should increment with each load', async () => {
      expect(loader.getLoadedCount()).toBe(0)
      
      await loader.loadDefaults()
      expect(loader.getLoadedCount()).toBeGreaterThan(0)
    })

    it('should not double-count re-loads', async () => {
      const config = DEFAULT_WAVETABLES[0]
      
      await loader.load(config)
      expect(loader.getLoadedCount()).toBe(1)
      
      await loader.load(config)
      expect(loader.getLoadedCount()).toBe(1)
    })
  })

  describe('clear', () => {
    it('should remove all loaded wavetables', async () => {
      await loader.loadDefaults()
      expect(loader.getLoadedCount()).toBeGreaterThan(0)
      
      loader.clear()
      
      expect(loader.getLoadedCount()).toBe(0)
      expect(loader.getLoadedNames()).toHaveLength(0)
    })

    it('should allow loading after clear', async () => {
      await loader.loadDefaults()
      loader.clear()
      
      await loader.loadDefaults()
      expect(loader.getLoadedCount()).toBeGreaterThan(0)
    })
  })

  describe('createSampler', () => {
    it('should create sampler from loaded wavetable', async () => {
      await loader.loadDefaults()
      
      const sampler = loader.createSampler('sine')
      expect(sampler).not.toBeNull()
      expect(sampler).toBeDefined()
    })

    it('should return null for non-existent wavetable', () => {
      const sampler = loader.createSampler('non-existent')
      expect(sampler).toBeNull()
    })

    it('should return null before loading', () => {
      const sampler = loader.createSampler('sine')
      expect(sampler).toBeNull()
    })
  })

  describe('getProgress', () => {
    it('should show no progress initially', () => {
      const progress = loader.getProgress()
      
      expect(progress.total).toBe(0)
      expect(progress.loaded).toBe(0)
      expect(progress.loading).toBe(0)
      expect(progress.complete).toBe(false)
    })

    it('should show loading progress', async () => {
      const config = DEFAULT_WAVETABLES[0]
      
      const loadPromise = loader.load(config)
      const progressDuring = loader.getProgress()
      
      expect(progressDuring.loading).toBe(1)
      expect(progressDuring.complete).toBe(false)
      
      await loadPromise
      
      const progressAfter = loader.getProgress()
      expect(progressAfter.loaded).toBe(1)
      expect(progressAfter.loading).toBe(0)
      expect(progressAfter.complete).toBe(true)
    })

    it('should track multiple simultaneous loads', async () => {
      const configs: WavetableConfig[] = [
        {
          name: 'wt1',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        },
        {
          name: 'wt2',
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
        }
      ]

      const loadPromise = loader.loadAll(configs)
      const progressDuring = loader.getProgress()
      
      expect(progressDuring.total).toBe(2)
      expect(progressDuring.loading).toBe(2)
      
      await loadPromise
      
      const progressAfter = loader.getProgress()
      expect(progressAfter.loaded).toBe(2)
      expect(progressAfter.loading).toBe(0)
      expect(progressAfter.complete).toBe(true)
    })
  })

  describe('DEFAULT_WAVETABLES', () => {
    it('should have at least one default wavetable', () => {
      expect(DEFAULT_WAVETABLES.length).toBeGreaterThan(0)
    })

    it('should have sine wavetable', () => {
      const sine = DEFAULT_WAVETABLES.find(wt => wt.name === 'sine')
      expect(sine).toBeDefined()
    })

    it('should have valid structure', () => {
      DEFAULT_WAVETABLES.forEach(wt => {
        expect(wt).toHaveProperty('name')
        expect(wt).toHaveProperty('url')
        expect(typeof wt.name).toBe('string')
        expect(typeof wt.url).toBe('string')
      })
    })
  })

  describe('error handling', () => {
    it('should handle invalid URL gracefully', async () => {
      const config: WavetableConfig = {
        name: 'invalid',
        url: 'invalid-url'
      }

      await expect(loader.load(config)).rejects.toThrow()
    })

    it('should not store failed loads', async () => {
      const config: WavetableConfig = {
        name: 'invalid',
        url: 'invalid-url'
      }

      try {
        await loader.load(config)
      } catch {
        // Expected to fail
      }

      expect(loader.isLoaded('invalid')).toBe(false)
      expect(loader.getLoadedCount()).toBe(0)
    })
  })
})
