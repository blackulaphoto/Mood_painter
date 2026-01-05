/**
 * Sidebar Component
 * Displays current palette with color bubbles and actions
 */

import { useMemo } from 'react'
import { ColorBubble } from './ColorBubble'
import { useApp } from '../../context/AppContext'
import './Sidebar.css'

interface SidebarProps {
  onSave: () => void
  onLoad: () => void
  onSettings: () => void
}

export function Sidebar({ onSave, onLoad, onSettings }: SidebarProps) {
  const { paletteManager, clearPalette, paletteVersion } = useApp()

  const palette = useMemo(() => {
    return paletteManager?.getPalette() || []
  }, [paletteManager, paletteVersion])

  const stats = useMemo(() => {
    return paletteManager?.getStats() || { count: 0, isFull: false, notes: [] }
  }, [paletteManager, paletteVersion])

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Palette</h2>
        <span className="palette-count">
          {stats.count} / 24
          {stats.isFull && <span className="full-badge">FULL</span>}
        </span>
      </div>

      <div className="palette-display">
        {palette.length === 0 ? (
          <div className="empty-palette">
            <p>Play notes to build your palette</p>
          </div>
        ) : (
          <div className="color-bubbles">
            {palette.map((entry) => (
              <ColorBubble key={entry.id} entry={entry} size="medium" />
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-actions">
        <button 
          className="action-btn primary"
          onClick={onSave}
          disabled={palette.length === 0}
        >
          Save Palette
        </button>
        
        <button 
          className="action-btn secondary"
          onClick={onLoad}
        >
          Load Palette
        </button>
        
        <button 
          className="action-btn secondary"
          onClick={clearPalette}
          disabled={palette.length === 0}
        >
          Clear
        </button>
        
        <button 
          className="action-btn secondary"
          onClick={onSettings}
        >
          Settings
        </button>
      </div>
    </div>
  )
}
