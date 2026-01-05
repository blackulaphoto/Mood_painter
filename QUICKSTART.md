# Quick Start Guide

**Get Mood Painter foundation running in 2 minutes.**

---

## Prerequisites

- Node.js 18+ installed
- Terminal/command line access

---

## Setup (First Time)

```bash
# Navigate to project
cd mood-painter

# Install dependencies (takes ~1-2 minutes)
npm install
```

---

## Verify Everything Works

```bash
# Run all tests (should see 72 tests passing)
npm test
```

**Expected output:**
```
✓ tests/unit/types.test.ts (6 tests)
✓ tests/unit/constants.test.ts (10 tests)
✓ tests/unit/mapping.test.ts (24 tests)
✓ tests/unit/ColorMapper.test.ts (6 tests)
✓ tests/unit/NoteTracker.test.ts (12 tests)
✓ tests/integration/storage.test.ts (14 tests)

Test Files  6 passed (6)
     Tests  72 passed (72)
```

**If you see this ✅ — everything works!**

---

## Test Individual Modules

```bash
# Test type definitions
npm test types

# Test constants
npm test constants

# Test note/color mapping
npm test mapping

# Test ColorMapper
npm test ColorMapper

# Test NoteTracker
npm test NoteTracker

# Test storage operations
npm test storage
```

---

## Try the Code (Interactive)

### Example 1: Convert Notes to Colors

```bash
# Start Node REPL
node

# Paste this:
const { ColorMapper } = await import('./src/core/visual/ColorMapper.js')
const mapper = new ColorMapper()

// Convert C note (soft press) to color
mapper.noteToColor('C', 0.3)
// { h: 0, s: 48, l: 50 } - Pale red

// Convert G note (hard press) to color
mapper.noteToColor('G', 0.9)
// { h: 210, s: 84, l: 50 } - Rich cyan
```

### Example 2: Track Unique Notes

```bash
# In Node REPL:
const { NoteTracker } = await import('./src/core/palette/NoteTracker.js')
const tracker = new NoteTracker()

tracker.addNote('C')  // Returns: true (added)
tracker.addNote('E')  // Returns: true (added)
tracker.addNote('G')  // Returns: true (added)
tracker.addNote('C')  // Returns: false (duplicate)

tracker.getCount()    // Returns: 3
tracker.getNotes()    // Returns: ['C', 'E', 'G']
tracker.isFull()      // Returns: false
```

### Example 3: Note to Frequency

```bash
# In Node REPL:
const { noteToFrequency } = await import('./src/utils/noteMapping.js')

noteToFrequency('A', 4)  // Returns: 440 Hz
noteToFrequency('C', 4)  // Returns: 261.63 Hz
noteToFrequency('G', 4)  // Returns: 392 Hz
```

---

## Project Structure (What's Built)

```
mood-painter/
├── src/
│   ├── types/          ✅ All TypeScript types
│   ├── utils/          ✅ Note/color mapping functions
│   └── core/
│       ├── visual/     ✅ ColorMapper
│       └── palette/    ✅ NoteTracker, storage
│
└── tests/              ✅ 72 passing tests
```

---

## What's Next?

**Foundation is complete (21% of total project).**

Remaining tasks:
- Audio Engine (Tone.js synthesis)
- Particle System (Three.js visuals)
- React UI Components (keyboard, sidebar, canvas)
- Integration (wire everything together)

**Read:** `HANDOFF.md` for complete continuation guide.

---

## Common Commands

```bash
# Run tests
npm test

# Run tests in watch mode (auto-rerun on changes)
npm test -- --watch

# Run specific test file
npm test ColorMapper

# Check TypeScript compilation
npx tsc --noEmit

# View coverage report
npm test -- --coverage
```

---

## Troubleshooting

**Tests fail?**
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

**TypeScript errors?**
```bash
# Verify TypeScript version (should be 5.3+)
npx tsc --version

# Check tsconfig.json exists
ls tsconfig.json
```

**Module not found?**
```bash
# Make sure you installed dependencies
npm install
```

---

## Documentation

- `README.md` - Full project overview
- `HANDOFF.md` - Continuation guide
- `TESTING.md` - Testing details
- `CONTRIBUTING.md` - Development guidelines
- `PROGRESS.md` - Task tracking

---

**That's it! Foundation is working. Ready to continue building.** ✅
