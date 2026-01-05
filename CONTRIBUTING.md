# Contributing to Mood Painter

Thank you for your interest in contributing to Mood Painter!

---

## Code of Conduct

This project follows strict engineering principles:

1. **No placeholders** - Every function must work or be marked as PROTOTYPE
2. **No fake success** - Never claim something works without proof
3. **Test-first** - Write tests before or alongside implementation
4. **Clear status** - Every deliverable must have STATUS, RISKS, BLOCKERS
5. **Truthfulness** - If you don't know, say you don't know

---

## Development Principles

### Dependency Flow (Strictly Enforced)

```
UI Components
    ↓ (events only)
Context/Hooks
    ↓ (state updates)
Core Logic (Audio, Visual, Palette)
    ↓ (never imports UI)
Utils (pure functions)
```

**Rules:**
- ✅ Components can import hooks and context
- ✅ Hooks can import core logic
- ✅ Core logic can import utils
- ❌ Core logic NEVER imports React components
- ❌ No circular dependencies between modules

---

## Getting Started

### 1. Clone and Install
```bash
git clone https://github.com/yourusername/mood-painter.git
cd mood-painter
npm install
```

### 2. Run Tests
```bash
npm test
```

All tests must pass before making changes.

### 3. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
```

---

## Making Changes

### Before Writing Code

1. **Read the task definition** in PROGRESS.md
2. **Understand dependencies** - Check what tasks must be complete first
3. **Read relevant SKILL.md** files (if applicable)
4. **Write tests first** (or alongside implementation)

### While Writing Code

1. **Follow TypeScript strict mode** - No `any` types
2. **Write pure functions** where possible
3. **Document complex logic** with comments
4. **Keep functions small** (<50 lines ideally)
5. **Use descriptive variable names**

### Example: Adding a New Utility Function

```typescript
// ❌ Bad
export function calc(n: any) {
  return n * 2
}

// ✅ Good
/**
 * Convert MIDI note number to frequency in Hz
 * @param midiNote - MIDI note number (0-127)
 * @returns Frequency in Hz
 */
export function midiNoteToFrequency(midiNote: number): number {
  if (midiNote < 0 || midiNote > 127) {
    throw new Error('MIDI note must be between 0 and 127')
  }
  return 440 * Math.pow(2, (midiNote - 69) / 12)
}
```

---

## Testing Requirements

### Every Feature Must Have Tests

**Unit Test** (isolated function):
```typescript
it('should convert MIDI 69 to 440 Hz (A4)', () => {
  expect(midiNoteToFrequency(69)).toBeCloseTo(440, 1)
})
```

**Integration Test** (module interaction):
```typescript
it('should save and load palette correctly', () => {
  savePalette(mockPalette)
  const loaded = loadPalette(mockPalette.id)
  expect(loaded).toEqual(mockPalette)
})
```

**Component Test** (React component):
```typescript
it('should call playNote when key clicked', () => {
  const playNote = vi.fn()
  render(<Keyboard onPlayNote={playNote} />)
  fireEvent.click(screen.getByText('C'))
  expect(playNote).toHaveBeenCalled()
})
```

### Run Tests Before Committing
```bash
npm test
```

All tests must pass. No exceptions.

---

## Commit Guidelines

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `test`: Adding tests
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting (no code change)
- `chore`: Build/tooling

**Examples:**
```bash
feat(palette): implement PaletteManager class

- Add NoteTracker integration
- Add ColorMapper integration
- Add storage operations
- Includes unit tests (100% coverage)

Closes #42
```

```bash
test(storage): add edge case tests for corrupt JSON

- Test invalid JSON parsing
- Test missing palette structure
- Verify error handling
```

---

## Pull Request Process

### 1. Create PR with Clear Description

**Title:** `feat(audio): Implement Wavetable Synth (T10)`

**Description Template:**
```markdown
## Summary
Implements wavetable synthesis engine with Tone.js.

## Changes
- Created WavetableSynth class
- Loaded 5 wavetable audio files
- Added ADSR envelope support
- 15 unit tests, all passing

## Status
- [x] Implementation complete
- [x] Tests passing
- [x] Documentation updated
- [ ] Integrated with AudioEngine (blocking: T11 not complete)

## Evidence
- Test results: `npm test WavetableSynth` (all pass)
- Wavetable files loaded from /public/wavetables/

## Risks/Blockers
None

## Next Actions
1. Integrate with AudioEngine (T11)
2. Add more wavetable presets (Phase 2)
```

### 2. Ensure CI Passes

GitHub Actions will run:
- TypeScript compilation
- All tests
- Linting (if configured)

All must pass before merge.

### 3. Code Review

At least one reviewer must approve.

**Review Checklist:**
- [ ] Code follows architecture principles
- [ ] Tests are comprehensive
- [ ] No circular dependencies
- [ ] Documentation is clear
- [ ] No placeholder code
- [ ] Proof of functionality provided

---

## File Organization

### Where to Put New Code

**Pure functions** → `src/utils/`
```typescript
// src/utils/mathHelpers.ts
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
```

**Core logic classes** → `src/core/{audio|visual|palette}/`
```typescript
// src/core/audio/VoicePool.ts
export class VoicePool {
  // Audio engine logic
}
```

**React components** → `src/components/{ComponentName}/`
```typescript
// src/components/Keyboard/Keyboard.tsx
export function Keyboard() {
  // Component logic
}
```

**React hooks** → `src/hooks/`
```typescript
// src/hooks/useAudioEngine.ts
export function useAudioEngine() {
  // Hook logic
}
```

**Type definitions** → `src/types/`
```typescript
// src/types/audio.ts
export interface Voice {
  id: string
  inUse: boolean
}
```

---

## Common Patterns

### Error Handling
```typescript
// ❌ Silent failure
try {
  loadPalette(id)
} catch {}

// ✅ Proper error handling
try {
  const palette = loadPalette(id)
  return palette
} catch (error) {
  console.error('Failed to load palette:', error)
  throw new Error(`Palette ${id} could not be loaded`)
}
```

### Async Functions
```typescript
// ✅ Always use async/await for promises
async function initialize(): Promise<void> {
  await Tone.start()
  await loadWavetables()
  console.log('Initialization complete')
}
```

### Type Safety
```typescript
// ❌ Using 'any'
function process(data: any) {
  return data.value
}

// ✅ Proper typing
function process(data: { value: number }): number {
  return data.value
}
```

---

## Documentation

### Code Comments
- **Why**, not **what** (code shows what)
- Complex algorithms need explanation
- Edge cases should be documented

```typescript
// ❌ Bad comment
// Set volume to level
this.volume.value = level

// ✅ Good comment
// Convert linear volume (0-1) to decibels for Web Audio API
this.volume.value = Tone.gainToDb(level)
```

### Function Documentation
```typescript
/**
 * Convert note name and octave to frequency in Hz
 * Uses equal temperament tuning with A4 = 440Hz reference
 * 
 * @param note - Note name (C, C#, D, etc.)
 * @param octave - Octave number (0-8)
 * @returns Frequency in Hz
 * @throws Error if octave is out of range
 * 
 * @example
 * noteToFrequency('A', 4) // Returns 440
 * noteToFrequency('C', 4) // Returns ~261.63
 */
export function noteToFrequency(note: NoteName, octave: Octave): number {
  // Implementation
}
```

---

## Anti-Patterns to Avoid

### 1. Refactoring Working Code
If it works and has tests, **don't touch it** unless fixing a bug.

### 2. Circular Dependencies
```typescript
// ❌ Bad
// fileA.ts
import { functionB } from './fileB'

// fileB.ts
import { functionA } from './fileA'

// ✅ Good
// Extract shared code to fileC.ts
```

### 3. Hardcoded Values
```typescript
// ❌ Bad
if (notes.length > 24) {
  throw new Error('Too many notes')
}

// ✅ Good
import { MAX_PALETTE_SIZE } from './constants'
if (notes.length > MAX_PALETTE_SIZE) {
  throw new Error(`Palette cannot exceed ${MAX_PALETTE_SIZE} notes`)
}
```

---

## Questions?

- Check PROGRESS.md for current task status
- Read TESTING.md for testing guidelines
- Review existing code for patterns
- Ask in discussions/issues

---

**Last Updated:** January 4, 2026  
**Maintainer:** [Your Name]
