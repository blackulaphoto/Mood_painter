# Mood Painter - Testing Guide

## Testing Philosophy

**Every feature must be testable or explicitly marked as PROTOTYPE.**

Testing follows the pyramid model:
- 60% Unit Tests (isolated functions)
- 30% Integration Tests (module interactions)
- 10% E2E Tests (full user workflows)

---

## Running Tests

### All Tests
```bash
npm test
```

### Watch Mode (Auto-rerun on changes)
```bash
npm test -- --watch
```

### Specific Test File
```bash
npm test types
npm test constants
npm test mapping
npm test ColorMapper
npm test NoteTracker
npm test storage
```

### Coverage Report
```bash
npm test -- --coverage
```

### UI Mode (Visual Test Runner)
```bash
npm test -- --ui
```

---

## Test Structure

### Unit Tests (`tests/unit/`)

Test individual functions and classes in isolation.

**Example: Note Mapping**
```typescript
describe('noteToFrequency', () => {
  it('should map C4 to 261.63 Hz', () => {
    expect(noteToFrequency('C', 4)).toBeCloseTo(261.63, 1)
  })
})
```

**Current Unit Tests:**
- ✅ `types.test.ts` - Type definitions compile
- ✅ `constants.test.ts` - Constants defined correctly
- ✅ `mapping.test.ts` - Note/color conversions
- ✅ `ColorMapper.test.ts` - Color mapping class
- ✅ `NoteTracker.test.ts` - Note tracking logic

---

### Integration Tests (`tests/integration/`)

Test how modules work together.

**Example: Storage Operations**
```typescript
describe('storage integration', () => {
  it('should save and load palette correctly', () => {
    savePalette(mockPalette)
    const loaded = loadPalette(mockPalette.id)
    expect(loaded).toEqual(mockPalette)
  })
})
```

**Current Integration Tests:**
- ✅ `storage.test.ts` - localStorage CRUD operations

---

### Component Tests (`tests/component/`) [Pending]

Test React components in isolation.

**Example: Keyboard Component**
```typescript
describe('Keyboard', () => {
  it('should call playNote when key clicked', () => {
    const playNote = vi.fn()
    render(<Keyboard onPlayNote={playNote} />)
    
    const cKey = screen.getByText('C')
    fireEvent.click(cKey)
    
    expect(playNote).toHaveBeenCalledWith('C', 4, expect.any(Number))
  })
})
```

**Pending Component Tests:**
- ⏳ Keyboard component
- ⏳ ColorBubble component
- ⏳ Sidebar component
- ⏳ MainCanvas component
- ⏳ Save/Load modals

---

### E2E Tests (`tests/e2e/`) [Pending]

Test complete user workflows.

**Example: Full Palette Creation**
```typescript
describe('E2E: Create and Save Palette', () => {
  it('should create palette from notes and save it', () => {
    // 1. User opens app
    // 2. Plays C, E, G notes
    // 3. Sees 3 bubbles in sidebar
    // 4. Clicks Save
    // 5. Enters name and emotion
    // 6. Palette saved to localStorage
    // 7. Appears in Load modal
  })
})
```

**Pending E2E Tests:**
- ⏳ Play note → audio + visual + palette update
- ⏳ Save palette → verify persistence
- ⏳ Load palette → verify restoration
- ⏳ Full session workflow

---

## Current Test Coverage

### Completed (T1-T6)

| Module | Tests | Coverage | Status |
|--------|-------|----------|--------|
| Types | 6 tests | 100% | ✅ |
| Constants | 10 tests | 100% | ✅ |
| Note Mapping | 12 tests | 100% | ✅ |
| Color Mapping | 12 tests | 100% | ✅ |
| ColorMapper | 6 tests | 100% | ✅ |
| NoteTracker | 12 tests | 100% | ✅ |
| Storage | 14 tests | 100% | ✅ |

**Total:** ~72 tests, all passing ✅

---

## Writing New Tests

### Test File Naming Convention
```
src/core/visual/ColorMapper.ts
→ tests/unit/ColorMapper.test.ts

src/core/palette/storage.ts
→ tests/integration/storage.test.ts
```

### Test Structure Template

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { FunctionToTest } from '../../src/path/to/module'

describe('Module Name', () => {
  // Setup before each test
  beforeEach(() => {
    // Initialize test state
  })

  // Cleanup after each test
  afterEach(() => {
    // Clean up resources
  })

  describe('functionName', () => {
    it('should do expected behavior', () => {
      // Arrange
      const input = 'test'

      // Act
      const result = functionToTest(input)

      // Assert
      expect(result).toBe('expected')
    })

    it('should handle edge case', () => {
      // Test edge cases
    })

    it('should throw error for invalid input', () => {
      expect(() => functionToTest(null)).toThrow()
    })
  })
})
```

---

## Test Naming Convention

Use descriptive test names following pattern:
```
test_[function]_[scenario]_[expected_result]
```

**Examples:**
- ✅ `should map C4 to 261.63 Hz`
- ✅ `should reject duplicate note`
- ✅ `should return null for non-existent palette`
- ❌ `test1`
- ❌ `works`

---

## Mocking

### When to Mock

**DO mock:**
- External APIs (when implemented)
- localStorage (sometimes, but we test real localStorage too)
- Web Audio API (complex, test integration separately)
- Three.js rendering (test setup, not GPU output)

**DON'T mock:**
- Pure functions (test them directly)
- Simple utilities (constants, mapping functions)
- Business logic in core layer

### Example: Mocking localStorage

```typescript
import { vi } from 'vitest'

describe('with mocked localStorage', () => {
  beforeEach(() => {
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    }
    global.localStorage = localStorageMock as any
  })

  it('should call localStorage.setItem', () => {
    savePalette(mockPalette)
    expect(localStorage.setItem).toHaveBeenCalled()
  })
})
```

---

## Testing Best Practices

### 1. Arrange-Act-Assert Pattern
```typescript
it('should convert note to color', () => {
  // Arrange
  const mapper = new ColorMapper()
  
  // Act
  const color = mapper.noteToColor('C', 0.8)
  
  // Assert
  expect(color.h).toBe(0)
})
```

### 2. Test One Thing Per Test
```typescript
// ❌ Bad: Testing multiple behaviors
it('should do everything', () => {
  expect(mapper.noteToColor('C', 0.8).h).toBe(0)
  expect(mapper.noteToColor('G', 0.6).h).toBe(210)
  expect(mapper.colorToString({h:0,s:50,l:50})).toBe('hsl(0, 50%, 50%)')
})

// ✅ Good: Separate tests
it('should convert C to red hue', () => {
  const color = mapper.noteToColor('C', 0.8)
  expect(color.h).toBe(0)
})

it('should convert G to cyan hue', () => {
  const color = mapper.noteToColor('G', 0.6)
  expect(color.h).toBe(210)
})
```

### 3. Use Descriptive Assertions
```typescript
// ❌ Vague
expect(result).toBeTruthy()

// ✅ Specific
expect(tracker.addNote('C')).toBe(true)
expect(tracker.getCount()).toBe(1)
```

### 4. Test Edge Cases
```typescript
describe('noteToFrequency', () => {
  it('should handle lowest octave', () => {
    expect(noteToFrequency('C', 0)).toBeGreaterThan(0)
  })

  it('should handle highest octave', () => {
    expect(noteToFrequency('C', 8)).toBeLessThan(10000)
  })
})
```

### 5. Clean Up Resources
```typescript
afterEach(() => {
  // Clear localStorage
  localStorage.clear()
  
  // Reset mocks
  vi.clearAllMocks()
  
  // Clean up DOM
  cleanup()
})
```

---

## Debugging Tests

### Run Single Test
```bash
npm test -- -t "should map C4 to 261.63 Hz"
```

### Verbose Output
```bash
npm test -- --reporter=verbose
```

### Debug in VSCode
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Tests",
  "program": "${workspaceFolder}/node_modules/vitest/vitest.mjs",
  "args": ["run"],
  "console": "integratedTerminal"
}
```

---

## Continuous Integration

### GitHub Actions Example (Future)
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm test
      - run: npm run build
```

---

## Test Metrics

### Current Status
- **Test Files:** 6
- **Test Cases:** ~72
- **Coverage:** 100% (foundation layer)
- **Passing:** All ✅

### Target Metrics (When Complete)
- **Coverage:** >80% overall
- **Unit Tests:** >100 test cases
- **Integration Tests:** >30 test cases
- **E2E Tests:** >10 critical paths
- **All tests pass in <10 seconds**

---

## Common Testing Patterns

### Testing Async Functions
```typescript
it('should load palette asynchronously', async () => {
  const palette = await paletteManager.load('test-id')
  expect(palette).not.toBeNull()
})
```

### Testing Errors
```typescript
it('should throw error for invalid note', () => {
  expect(() => noteToFrequency('Z', 4)).toThrow()
})
```

### Testing State Changes
```typescript
it('should update state when note added', () => {
  const initialCount = tracker.getCount()
  tracker.addNote('C')
  expect(tracker.getCount()).toBe(initialCount + 1)
})
```

---

## Appendix: Vitest Configuration

**Location:** `vite.config.ts`

```typescript
export default defineConfig({
  test: {
    globals: true,           // Use global test functions
    environment: 'jsdom',    // Simulate browser environment
    setupFiles: './src/test/setup.ts',  // Run before tests
  },
})
```

---

**Last Updated:** January 4, 2026  
**Status:** Foundation tests complete (T1-T6), Component/E2E tests pending
