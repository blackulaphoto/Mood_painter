import { describe, it, expect } from 'vitest'
import {
  MAX_PALETTE_SIZE,
  MAX_PARTICLES,
  PARTICLE_LIFESPAN,
  POLYPHONY_VOICES,
  DEFAULT_REVERB,
  DEFAULT_VOLUME,
  CHROMATIC_NOTES,
  DEFAULT_OCTAVE,
  DESKTOP_KEY_COUNT,
  MOBILE_KEY_COUNT
} from '../../src/utils/constants'

describe('T2: Constants & Configuration', () => {
  it('should define MAX_PALETTE_SIZE as 24', () => {
    expect(MAX_PALETTE_SIZE).toBe(24)
  })

  it('should define MAX_PARTICLES as 5000', () => {
    expect(MAX_PARTICLES).toBe(5000)
  })

  it('should define PARTICLE_LIFESPAN as 8 seconds', () => {
    expect(PARTICLE_LIFESPAN).toBe(8)
  })

  it('should define POLYPHONY_VOICES as 6', () => {
    expect(POLYPHONY_VOICES).toBe(6)
  })

  it('should define DEFAULT_REVERB between 0 and 1', () => {
    expect(DEFAULT_REVERB).toBeGreaterThanOrEqual(0)
    expect(DEFAULT_REVERB).toBeLessThanOrEqual(1)
  })

  it('should define DEFAULT_VOLUME between 0 and 1', () => {
    expect(DEFAULT_VOLUME).toBeGreaterThanOrEqual(0)
    expect(DEFAULT_VOLUME).toBeLessThanOrEqual(1)
  })

  it('should define CHROMATIC_NOTES with 12 notes', () => {
    expect(CHROMATIC_NOTES).toHaveLength(12)
    expect(CHROMATIC_NOTES[0]).toBe('C')
    expect(CHROMATIC_NOTES[11]).toBe('B')
  })

  it('should define DEFAULT_OCTAVE as 4', () => {
    expect(DEFAULT_OCTAVE).toBe(4)
  })

  it('should define DESKTOP_KEY_COUNT as 24', () => {
    expect(DESKTOP_KEY_COUNT).toBe(24)
  })

  it('should define MOBILE_KEY_COUNT as 12', () => {
    expect(MOBILE_KEY_COUNT).toBe(12)
  })
})
