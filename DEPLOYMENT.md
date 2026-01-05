# Mood Painter - Deployment Guide

## Current Status: Foundation Only (No UI Yet)

**⚠️ WARNING:** This package contains only the foundation layer (types, utils, core logic).  
The UI components are not yet implemented, so deploying now will result in a blank page.

**Wait for:** Tasks T14-T28 to be completed before deploying.

---

## When Ready: Deployment Options

### Option 1: Vercel (Recommended for Frontend)

#### Prerequisites
- Vercel account (free tier works)
- GitHub repository

#### Steps

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Foundation layer complete (T1-T6)"
git remote add origin https://github.com/yourusername/mood-painter.git
git push -u origin main
```

2. **Deploy to Vercel**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts:
# - Link to existing project or create new
# - Set up project settings (auto-detected from vite.config.ts)
# - Deploy
```

3. **Configure Build Settings** (if manual setup)
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

4. **Environment Variables** (when needed)
- Add in Vercel Dashboard → Settings → Environment Variables
- Copy from `.env.example`

---

### Option 2: Netlify

#### Steps

1. **Push to GitHub** (same as above)

2. **Deploy via Netlify Dashboard**
- Go to Netlify → Add new site → Import from Git
- Select repository
- Build settings:
  - Build command: `npm run build`
  - Publish directory: `dist`

3. **Or use Netlify CLI**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

---

### Option 3: Local Build + Static Hosting

#### Build for Production
```bash
npm run build
```

This creates a `dist/` folder with optimized static files.

#### Preview Build Locally
```bash
npm run preview
```

#### Deploy `dist/` folder to:
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting
- Any static file host

---

## Performance Considerations

### Build Optimizations (Already Configured)
- ✅ TypeScript compilation
- ✅ Tree-shaking (Vite default)
- ✅ Code splitting (automatic)
- ✅ Asset optimization

### Future Optimizations (When Audio/Visual Added)
- Lazy load wavetable audio files
- Implement particle count based on device capability
- Use Web Workers for heavy computation
- Service Worker for offline support

---

## Environment-Specific Configuration

### Development
```bash
npm run dev
# Runs on http://localhost:5173
# Hot module replacement enabled
# Source maps enabled
```

### Production
```bash
npm run build
npm run preview
# Minified bundles
# Optimized assets
# No source maps
```

---

## Health Checks & Monitoring

### Pre-Deployment Checklist
- [ ] All tests passing (`npm test`)
- [ ] TypeScript compilation successful (`npm run build`)
- [ ] No console errors in browser
- [ ] localStorage working in target browsers
- [ ] Audio context initializes on user interaction (when implemented)
- [ ] WebGL supported in target browsers (when implemented)

### Post-Deployment Checks
- [ ] Site loads without errors
- [ ] Console shows no critical errors
- [ ] LocalStorage saves/loads correctly
- [ ] Performance metrics acceptable (Core Web Vitals)

---

## Browser Support

### Minimum Requirements (When Full App Complete)
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Required APIs
- Web Audio API ✅
- localStorage ✅
- WebGL 2.0 (for Three.js particles)
- ES6+ JavaScript

### Not Supported
- Internet Explorer (any version)
- Legacy browsers without Web Audio API

---

## Rollback Strategy

### Vercel
```bash
# Rollback to previous deployment
vercel rollback
```

### Netlify
- Go to Deploys → Select previous deploy → Publish deploy

### Git-Based Rollback
```bash
git revert HEAD
git push
# Trigger new deployment
```

---

## Future: Backend Integration

Currently, Mood Painter is a static frontend-only app (localStorage).

**When adding backend (Phase 2):**
- Deploy backend to Railway/Render/AWS
- Update API endpoints in environment variables
- Add CORS configuration
- Implement authentication (if needed)

---

## Cost Estimates

### Free Tier (Sufficient for MVP)
- **Vercel:** Unlimited personal projects
- **Netlify:** 100GB bandwidth, 300 build minutes/month
- **GitHub Pages:** Unlimited for public repos

### Paid Tier (If needed later)
- **Vercel Pro:** $20/month (better analytics, more bandwidth)
- **Netlify Pro:** $19/month (more build minutes, analytics)

---

## Security Notes

### Current Security Posture
- ✅ No user authentication required
- ✅ No sensitive data stored (localStorage only)
- ✅ No backend API calls
- ✅ All client-side code (auditable)

### Future Considerations (When Backend Added)
- Implement rate limiting
- Add HTTPS enforcement
- Secure API keys (never in client code)
- CORS properly configured

---

## Support & Troubleshooting

### Common Issues

**Build Fails:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**TypeScript Errors:**
```bash
# Check TypeScript version
npx tsc --version
# Should be 5.3+

# Rebuild
npm run build
```

**Tests Fail:**
```bash
# Run tests with verbose output
npm test -- --reporter=verbose
```

---

**Last Updated:** January 4, 2026  
**Status:** Foundation Complete, UI Pending
