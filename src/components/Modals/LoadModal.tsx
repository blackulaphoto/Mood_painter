/**
 * Load Modal Component
 * Modal for loading saved palettes
 */

import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { SavedPalette } from '../../types/palette'
import { ColorBubble } from '../Sidebar/ColorBubble'
import './Modal.css'

interface LoadModalProps {
  isOpen: boolean
  onClose: () => void
}

export function LoadModal({ isOpen, onClose }: LoadModalProps) {
  const { loadPalette, deletePalette, getAllPalettes } = useApp()
  const [palettes, setPalettes] = useState<SavedPalette[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadPalettes()
    }
  }, [isOpen])

  const loadPalettes = async () => {
    setLoading(true)
    setError(null)

    try {
      const saved = await getAllPalettes()
      setPalettes(saved)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load palettes')
    } finally {
      setLoading(false)
    }
  }

  const handleLoad = async (id: string) => {
    try {
      await loadPalette(id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load palette')
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) {
      return
    }

    try {
      const deleted = await deletePalette(id)
      if (deleted) {
        setPalettes(prev => prev.filter(p => p.id !== id))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <h2>Load Palette</h2>

        <div className="modal-body">
          {loading && <div className="loading">Loading palettes...</div>}
          
          {error && <div className="error-message">{error}</div>}

          {!loading && palettes.length === 0 && (
            <div className="empty-state">
              <p>No saved palettes yet.</p>
              <p>Play some notes and save your first palette!</p>
            </div>
          )}

          {!loading && palettes.length > 0 && (
            <div className="palette-list">
              {palettes.map((palette) => (
                <div key={palette.id} className="palette-item">
                  <div className="palette-info">
                    <h3>{palette.name}</h3>
                    {palette.emotion && (
                      <span className="emotion-tag">{palette.emotion}</span>
                    )}
                    <div className="palette-preview">
                      {palette.entries.slice(0, 12).map((entry) => (
                        <ColorBubble key={entry.id} entry={entry} size="small" />
                      ))}
                      {palette.entries.length > 12 && (
                        <span className="more-count">+{palette.entries.length - 12}</span>
                      )}
                    </div>
                    <span className="timestamp">
                      {new Date(palette.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="palette-actions">
                    <button
                      className="action-btn primary small"
                      onClick={() => handleLoad(palette.id)}
                    >
                      Load
                    </button>
                    <button
                      className="action-btn danger small"
                      onClick={() => handleDelete(palette.id, palette.name)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="action-btn secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
