/**
 * Main App Component
 * Integrates all UI components and manages modal state
 */

import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { Keyboard } from './components/Keyboard/Keyboard'
import { Sidebar } from './components/Sidebar/Sidebar'
import { Canvas } from './components/Canvas/Canvas'
import { SaveModal } from './components/Modals/SaveModal'
import { LoadModal } from './components/Modals/LoadModal'
import { SettingsPanel } from './components/Modals/SettingsPanel'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import './App.css'

function AppContent() {
  const { initialize, initialized, initializing, initError, playNote, stopNote } = useApp()
  
  const [saveModalOpen, setSaveModalOpen] = useState(false)
  const [loadModalOpen, setLoadModalOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Enable keyboard shortcuts when initialized
  useKeyboardShortcuts({
    onKeyPress: playNote,
    onKeyRelease: stopNote,
    enabled: initialized
  })

  const handleInitialize = async () => {
    try {
      await initialize()
    } catch (err) {
      console.error('Failed to initialize:', err)
    }
  }

  if (!initialized) {
    return (
      <div className="init-screen">
        <div className="init-content">
          <h1>Mood Painter</h1>
          <p>Paint with sound. Create synesthetic color palettes.</p>
          
          {initError && (
            <div className="error-message">{initError}</div>
          )}
          
          <button
            className="init-btn"
            onClick={handleInitialize}
            disabled={initializing}
          >
            {initializing ? 'Initializing...' : 'Start'}
          </button>
          
          <p className="init-note">
            Click to enable audio and begin painting
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Mood Painter</h1>
        <p className="keyboard-hint">Use your computer keyboard or click keys below</p>
      </header>

      <main className="app-main">
        <Canvas />
        <Sidebar
          onSave={() => setSaveModalOpen(true)}
          onLoad={() => setLoadModalOpen(true)}
          onSettings={() => setSettingsOpen(true)}
        />
      </main>

      <footer className="app-footer">
        <Keyboard />
      </footer>

      {/* Modals */}
      <SaveModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
      />
      <LoadModal
        isOpen={loadModalOpen}
        onClose={() => setLoadModalOpen(false)}
      />
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
