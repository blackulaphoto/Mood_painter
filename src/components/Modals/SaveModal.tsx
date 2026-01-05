/**
 * Save Modal Component
 * Modal for saving current palette with name and emotion tag
 */

import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import './Modal.css'

interface SaveModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SaveModal({ isOpen, onClose }: SaveModalProps) {
  const { savePalette } = useApp()
  const [name, setName] = useState('')
  const [emotion, setEmotion] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Please enter a name')
      return
    }

    setSaving(true)
    setError(null)

    try {
      await savePalette(name.trim(), emotion.trim())
      setName('')
      setEmotion('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setName('')
    setEmotion('')
    setError(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Save Palette</h2>

        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="palette-name">Name *</label>
            <input
              id="palette-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sunset Dreams"
              maxLength={50}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="palette-emotion">Emotion Tag</label>
            <input
              id="palette-emotion"
              type="text"
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              placeholder="e.g., peaceful, energetic"
              maxLength={30}
            />
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="modal-actions">
          <button
            className="action-btn secondary"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="action-btn primary"
            onClick={handleSave}
            disabled={saving || !name.trim()}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
