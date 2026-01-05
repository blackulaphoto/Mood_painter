/**
 * Storage Operations
 * localStorage CRUD operations for saved palettes
 */

import { SavedPalette } from '../../types/palette'
import { STORAGE_PREFIX } from '../../utils/constants'

/**
 * Save palette to localStorage
 */
export function savePalette(palette: SavedPalette): void {
  const key = `${STORAGE_PREFIX}${palette.id}`
  const json = JSON.stringify(palette)
  localStorage.setItem(key, json)
}

/**
 * Load palette from localStorage by ID
 * Returns null if not found
 */
export function loadPalette(id: string): SavedPalette | null {
  const key = `${STORAGE_PREFIX}${id}`
  const json = localStorage.getItem(key)
  
  if (!json) {
    return null
  }

  try {
    return JSON.parse(json) as SavedPalette
  } catch (error) {
    console.error('Failed to parse palette JSON:', error)
    return null
  }
}

/**
 * Get all palette IDs from localStorage
 */
export function getAllPaletteIds(): string[] {
  const ids: string[] = []

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith(STORAGE_PREFIX)) {
      const id = key.replace(STORAGE_PREFIX, '')
      ids.push(id)
    }
  }

  return ids
}

/**
 * Get all palettes from localStorage
 */
export function getAllPalettes(): SavedPalette[] {
  const ids = getAllPaletteIds()
  const palettes: SavedPalette[] = []

  for (const id of ids) {
    const palette = loadPalette(id)
    if (palette) {
      palettes.push(palette)
    }
  }

  // Sort by timestamp (newest first)
  return palettes.sort((a, b) => b.timestamp - a.timestamp)
}

/**
 * Delete palette from localStorage
 */
export function deletePalette(id: string): boolean {
  const key = `${STORAGE_PREFIX}${id}`
  const existed = localStorage.getItem(key) !== null
  localStorage.removeItem(key)
  return existed
}

/**
 * Clear all palettes from localStorage
 */
export function clearAllPalettes(): void {
  const ids = getAllPaletteIds()
  for (const id of ids) {
    deletePalette(id)
  }
}

/**
 * Export palette as JSON string (for download)
 */
export function exportPalette(palette: SavedPalette): string {
  return JSON.stringify(palette, null, 2)
}

/**
 * Import palette from JSON string
 */
export function importPalette(json: string): SavedPalette | null {
  try {
    const palette = JSON.parse(json) as SavedPalette
    
    // Validate structure
    if (!palette.id || !palette.name || !palette.entries) {
      throw new Error('Invalid palette structure')
    }

    return palette
  } catch (error) {
    console.error('Failed to import palette:', error)
    return null
  }
}
