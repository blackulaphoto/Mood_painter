# Mood Painter 🎨🎹

**Paint with sound.** Create synesthetic color palettes through musical exploration.

A web application that transforms musical notes into atmospheric color visualizations. Play notes on a piano keyboard and watch colored particles bloom in a central orb, building unique color palettes that you can save and share.

---

## Features

✨ **Synesthetic Color Mapping** - Each musical note maps to a unique color on the chromatic circle  
🎹 **Interactive Piano** - 24-key piano (2 octaves) with mouse, touch, and keyboard support  
🎵 **Real-time Audio** - High-quality synthesis with ADSR envelopes, reverb, and filtering  
💫 **Particle Visualization** - GPU-accelerated atmospheric mist particles  
🎨 **Palette Management** - Build, save, and load color palettes (max 24 unique notes)  
⚙️ **Customizable Settings** - Adjust reverb, volume, filter, and particle count  
📱 **Responsive Design** - Works on desktop, tablet, and mobile  

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern browser with WebGL support

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

The build output will be in the `dist/` directory.

---

## Usage

### 1. Initialize
Click the **"Start"** button to initialize the audio system (required for Web Audio API).

### 2. Play Notes

**Mouse/Touch:**
- Click or tap piano keys
- Press position affects velocity (louder = lower on key)

**Computer Keyboard:**
- Lower octave (C4-B4): `Z X C V B N M` (white keys) + `S D G H J` (black keys)
- Upper octave (C5-B5): `Q W E R T Y U` (white keys) + `2 3 5 6 7` (black keys)
- Hold `Shift` for maximum velocity

### 3. Build Your Palette
- Each unique note adds a color bubble to the sidebar
- Maximum 24 notes (one per chromatic note name)
- Notes at different octaves count as the same note
- Palette shows current count (e.g., "12 / 24")

### 4. Save & Load
- Click **"Save Palette"** to save with a name and emotion tag
- Click **"Load Palette"** to browse and restore saved palettes
- Palettes persist in browser localStorage

### 5. Adjust Settings
- **Volume** - Master volume (0-100%)
- **Reverb** - Spatial depth (0-100%)
- **Filter Cutoff** - Tone brightness (200-10000 Hz)
- **Particles per Note** - Visual density (5-50)

---

## Color Mapping

Notes map to hues on the chromatic circle (30° intervals):

| Note | Hue | Color |
|------|-----|-------|
| C | 0° | Red |
| C# | 30° | Orange-Red |
| D | 60° | Orange |
| D# | 90° | Yellow-Orange |
| E | 120° | Yellow |
| F | 150° | Yellow-Green |
| F# | 180° | Cyan |
| G | 210° | Blue-Cyan |
| G# | 240° | Blue |
| A | 270° | Blue-Purple |
| A# | 300° | Purple |
| B | 330° | Red-Purple |

**Velocity** affects saturation (30% at softest, 90% at loudest).

---

## Architecture

### Core Systems
- **Audio Engine** - Tone.js-based synthesis with polyphony (6 voices)
- **Particle System** - Object-pooled particles with 8-second lifecycle
- **Palette Manager** - Note tracking and localStorage persistence
- **Color Mapper** - Note-to-HSL conversion

### UI Layer
- **React 18** with TypeScript
- **Three.js** for GPU-accelerated rendering
- **Context API** for global state management

### File Structure
```
mood-painter/
├── src/
│   ├── core/           # Core systems (audio, visual, palette)
│   ├── types/          # TypeScript definitions
│   ├── utils/          # Utilities and constants
│   ├── context/        # React Context
│   ├── components/     # React components
│   └── hooks/          # Custom React hooks
├── tests/              # Unit and integration tests
└── public/             # Static assets
```

---

## Development

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test AudioEngine
```

### Code Quality
```bash
# TypeScript type checking
npx tsc --noEmit
```

---

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Manual Deploy
```bash
npm run build
# Upload dist/ folder to any static hosting
```

---

## Browser Compatibility

**Minimum Requirements:**
- Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- WebGL 1.0
- Web Audio API

---

## Performance Tips

1. **Lower particle count** if experiencing lag (Settings → Particles per Note)
2. **Close other tabs** using Web Audio API
3. **Use headphones** for best audio quality
4. **Enable hardware acceleration** in browser settings

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Z-M` | Play lower octave (C4-B4) |
| `Q-U` | Play upper octave (C5-B5) |
| `Shift + Key` | Play at maximum velocity |
| `Esc` | Close modals |

---

## Troubleshooting

### Audio not working
- Ensure you clicked "Start" (user interaction required)
- Check browser permissions (allow audio)
- Try different browser

### Particles not visible
- Check WebGL support: visit [get.webgl.org](https://get.webgl.org)
- Update graphics drivers
- Try lower particle count

### Performance issues
- Reduce particle count in settings
- Close other tabs
- Use desktop browser (mobile may be slower)

### Palette not saving
- Check browser storage quota
- Ensure cookies/localStorage enabled
- Clear old saved palettes

---

**Enjoy painting with sound!** 🎨🎵

Primary branch: main
