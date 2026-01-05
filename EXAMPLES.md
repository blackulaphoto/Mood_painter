# PaletteManager Usage Examples

## Basic Usage

```typescript
import { PaletteManager } from './src/core/palette/PaletteManager'

// Create new manager
const manager = new PaletteManager()

// Add notes
manager.addNote('C', 4, 0.8)  // C4, hard press
manager.addNote('E', 4, 0.7)  // E4, medium press
manager.addNote('G', 4, 0.9)  // G4, very hard press

// Check what we have
console.log(manager.getCount())      // 3
console.log(manager.hasNote('C'))    // true
console.log(manager.isFull())        // false

// Get palette
const palette = manager.getPalette()
// Returns:
// [
//   { note: 'C', octave: 4, color: { h: 0, s: 78, l: 50 } },
//   { note: 'E', octave: 4, color: { h: 120, s: 72, l: 50 } },
//   { note: 'G', octave: 4, color: { h: 210, s: 84, l: 50 } }
// ]
```

---

## Save and Load

```typescript
// Create a palette
const manager = new PaletteManager()
manager.addNote('C', 4, 0.8)
manager.addNote('E', 4, 0.7)
manager.addNote('G', 4, 0.9)

// Save it
const id = await manager.save('C Major Chord', 'happy')
console.log('Saved with ID:', id)

// Clear and create new palette
manager.clear()
manager.addNote('A', 4, 0.6)
console.log(manager.getCount())  // 1

// Load the saved palette (replaces current)
await manager.load(id)
console.log(manager.getCount())  // 3 (back to C-E-G)
```

---

## Working with Multiple Palettes

```typescript
// Get all saved palettes
const saved = await manager.getAllSaved()
console.log(`You have ${saved.length} saved palettes`)

// Display saved palettes
saved.forEach(palette => {
  console.log(`${palette.name} (${palette.emotion})`)
  console.log(`  Notes: ${palette.entries.map(e => e.note).join(', ')}`)
  console.log(`  Saved: ${new Date(palette.timestamp).toLocaleString()}`)
})

// Delete a palette
const deleted = await manager.delete(id)
if (deleted) {
  console.log('Palette deleted')
}
```

---

## Duplicate Prevention

```typescript
const manager = new PaletteManager()

manager.addNote('C', 4, 0.8)  // ✅ Added
manager.addNote('C', 5, 0.6)  // ❌ Rejected (duplicate note name)

console.log(manager.getCount())  // 1 (only one C)

// Same note name = duplicate, even if different octave or velocity
manager.addNote('E', 4, 0.7)  // ✅ Added (different note)
manager.addNote('E', 3, 0.9)  // ❌ Rejected (duplicate E)
```

---

## Max Limit (24 Notes)

```typescript
const manager = new PaletteManager()

// Add 12 chromatic notes
const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Add each note once (12 total)
notes.forEach(note => {
  manager.addNote(note, 4, 0.8)
})

console.log(manager.getCount())   // 12
console.log(manager.isFull())     // false

// Add each note again with different octave (reach 24)
notes.forEach(note => {
  manager.addNote(note, 5, 0.8)
})

console.log(manager.getCount())   // 24
console.log(manager.isFull())     // true

// Try to add more
const added = manager.addNote('C', 6, 0.8)
console.log(added)                // false (rejected, at max)
```

---

## Get Statistics

```typescript
const manager = new PaletteManager()
manager.addNote('C', 4, 0.8)
manager.addNote('E', 4, 0.7)
manager.addNote('G', 4, 0.9)

const stats = manager.getStats()
console.log(stats)
// {
//   count: 3,
//   isFull: false,
//   notes: ['C', 'E', 'G']
// }
```

---

## Complete Workflow

```typescript
async function createAndSavePalette() {
  const manager = new PaletteManager()
  
  // Build palette from user input
  manager.addNote('C', 4, 0.8)
  manager.addNote('E', 4, 0.7)
  manager.addNote('G', 4, 0.9)
  manager.addNote('B', 4, 0.6)
  
  // Save it
  const id = await manager.save('Cmaj7 Chord', 'dreamy')
  console.log('Saved:', id)
  
  return id
}

async function loadAndModify(id) {
  const manager = new PaletteManager()
  
  // Load existing palette
  await manager.load(id)
  console.log('Loaded palette with', manager.getCount(), 'notes')
  
  // Add more notes
  manager.addNote('D', 4, 0.7)
  manager.addNote('F', 4, 0.8)
  
  // Save as new palette
  const newId = await manager.save('Extended Palette', 'complex')
  console.log('Saved modified version:', newId)
}

// Use it
const id = await createAndSavePalette()
await loadAndModify(id)
```

---

## Error Handling

```typescript
const manager = new PaletteManager()

// Loading non-existent palette throws
try {
  await manager.load('invalid-id')
} catch (error) {
  console.error('Palette not found:', error.message)
}

// Deleting non-existent palette returns false (doesn't throw)
const deleted = await manager.delete('invalid-id')
console.log(deleted)  // false
```

---

## Working with Colors

```typescript
const manager = new PaletteManager()

// Add notes with different velocities
manager.addNote('C', 4, 0.3)  // Soft = pale color
manager.addNote('E', 4, 0.8)  // Hard = rich color

const palette = manager.getPalette()

// Access color data
palette.forEach(entry => {
  console.log(`${entry.note}:`)
  console.log(`  Hue: ${entry.color.h}°`)
  console.log(`  Saturation: ${entry.color.s}%`)
  console.log(`  Lightness: ${entry.color.l}%`)
  
  // Convert to CSS
  const cssColor = `hsl(${entry.color.h}, ${entry.color.s}%, ${entry.color.l}%)`
  console.log(`  CSS: ${cssColor}`)
})
```

---

## Integration with UI (Future)

```typescript
// When user plays note on keyboard
function onNotePressed(note, octave, velocity) {
  const added = paletteManager.addNote(note, octave, velocity)
  
  if (added) {
    // Update UI - add new bubble to sidebar
    updateSidebar(paletteManager.getPalette())
  } else {
    // Note was duplicate or palette full
    if (paletteManager.isFull()) {
      showMessage('Palette is full (24 notes max)')
    } else {
      showMessage(`${note} already in palette`)
    }
  }
}

// When user clicks Save button
async function onSaveClick() {
  const name = prompt('Palette name:')
  const emotion = prompt('Emotion tag:')
  
  const id = await paletteManager.save(name, emotion)
  showMessage(`Saved as "${name}"`)
  
  // Refresh saved palettes list
  const saved = await paletteManager.getAllSaved()
  updateGallery(saved)
}

// When user clicks Load button
async function onLoadClick(id) {
  await paletteManager.load(id)
  
  // Update UI with loaded palette
  updateSidebar(paletteManager.getPalette())
  clearCanvas() // Clear visual mist
}
```
