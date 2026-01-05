/**
 * Settings Panel Component
 * Modal for adjusting audio and visual settings
 */

import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { ColorMode } from '../../utils/colorMapping'
import { SoundBankId, SOUND_BANK_LABELS } from '../../core/audio/soundBanks'
import './Modal.css'

interface SettingsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const { settings, updateSettings } = useApp()

  const [reverb, setReverb] = useState(settings.reverb)
  const [volume, setVolume] = useState(settings.volume)
  const [filterCutoff, setFilterCutoff] = useState(settings.filterCutoff)
  const [particleCount, setParticleCount] = useState(settings.particleCount)
  const [colorMode, setColorMode] = useState(settings.colorMode)
  const [soundBank, setSoundBank] = useState(settings.soundBank)

  // Sync with context when opened
  useEffect(() => {
    if (isOpen) {
      setReverb(settings.reverb)
      setVolume(settings.volume)
      setFilterCutoff(settings.filterCutoff)
      setParticleCount(settings.particleCount)
      setColorMode(settings.colorMode)
      setSoundBank(settings.soundBank)
    }
  }, [isOpen, settings])

  const handleApply = () => {
    updateSettings({
      reverb,
      volume,
      filterCutoff,
      particleCount,
      colorMode,
      soundBank
    })
    onClose()
  }

  const handleReset = () => {
    setReverb(0.3)
    setVolume(0.8)
    setFilterCutoff(2000)
    setParticleCount(80)
    setColorMode('shimmer')
    setSoundBank('synth')
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>

        <div className="modal-body">
          <div className="settings-section">
            <h3>Audio</h3>

            <div className="form-group">
              <label htmlFor="volume">
                Volume: {Math.round(volume * 100)}%
              </label>
              <input
                id="volume"
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reverb">
                Reverb: {Math.round(reverb * 100)}%
              </label>
              <input
                id="reverb"
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={reverb}
                onChange={(e) => setReverb(parseFloat(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="filter">
                Filter Cutoff: {filterCutoff} Hz
              </label>
              <input
                id="filter"
                type="range"
                min="200"
                max="10000"
                step="100"
                value={filterCutoff}
                onChange={(e) => setFilterCutoff(parseInt(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="soundBank">Sound Bank</label>
              <select
                id="soundBank"
                className="color-mode-select"
                value={soundBank}
                onChange={(e) => setSoundBank(e.target.value as SoundBankId)}
              >
                {(Object.keys(SOUND_BANK_LABELS) as SoundBankId[]).map((bankId) => (
                  <option key={bankId} value={bankId}>
                    {SOUND_BANK_LABELS[bankId]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="settings-section">
            <h3>Visual</h3>

            <div className="form-group">
              <label htmlFor="particles">
                Particles per Note: {particleCount}
              </label>
              <input
                id="particles"
                type="range"
                min="10"
                max="200"
                step="10"
                value={particleCount}
                onChange={(e) => setParticleCount(parseInt(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="colorMode">Color Palette</label>
              <select
                id="colorMode"
                className="color-mode-select"
                value={colorMode}
                onChange={(e) => setColorMode(e.target.value as ColorMode)}
              >
                <option value="vibrant">Vibrant - Bright, saturated</option>
                <option value="deep">Deep - Rich, dark tones</option>
                <option value="pastel">Pastel - Soft, gentle hues</option>
                <option value="neon">Neon - Electric, glowing</option>
                <option value="crimson">Crimson - Warm, red-shifted</option>
                <option value="shimmer">Shimmer - Varied, sparkling</option>
                <option value="jewel">Jewel - Gemstone depth</option>
                <option value="earth">Earth - Natural, warm</option>
              </select>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="action-btn secondary" onClick={handleReset}>
            Reset to Defaults
          </button>
          <button className="action-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="action-btn primary" onClick={handleApply}>
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}
