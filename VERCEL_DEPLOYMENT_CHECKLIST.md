# ✅ Vercel Deployment Checklist

## Pre-Deployment Fixes ✓

### 1. Fixed Issues
- [x] **vercel.json** - Removed invalid JSON comment
- [x] **Build Test** - Successfully builds locally (`npm run build`)

---

## Deployment Steps

### Step 1: Ensure Code is Committed to GitHub

```bash
# Check current status
git status

# Add all changes
git add .

# Commit changes
git commit -m "Fix: Remove invalid comment from vercel.json for deployment"

# Push to GitHub
git push origin main
```

### Step 2: Deploy to Vercel

#### Option A: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel**
   - Visit https://vercel.com
   - Sign in with GitHub

2. **Import Project**
   - Click "Add New..." → "Project"
   - Select your `hakathon-I` or `ai-startup-book` repository
   - Click "Import"

3. **Configure Project Settings**
   
   Vercel should auto-detect Docusaurus. Verify these settings:
   
   - **Framework Preset:** `Docusaurus` (auto-detected)
   - **Root Directory:** `./` (leave as default)
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`
   - **Node.js Version:** `20.x` (matches your package.json engines)

4. **Environment Variables**
   
   > [!IMPORTANT]
   > **DO NOT** add backend API keys (GEMINI_API_KEY, QDRANT_API_KEY) to Vercel!
   > 
   > These are only needed for the backend API (in the `/api` folder), not the frontend.
   > The frontend is a static Docusaurus site and doesn't need these keys.

   Leave environment variables **empty** for now.

5. **Deploy**
   - Click "Deploy"
   - Wait 3-5 minutes for build to complete
   - You'll get a URL like: `https://ai-startup-book-xxx.vercel.app`

#### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? ai-startup-book
# - Directory? ./
# - Override settings? No

# For production deployment
vercel --prod
```

---

## Common Deployment Issues & Solutions

### Issue 1: Build Fails with "Module not found"

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue 2: Images Not Loading

**Cause:** Images referenced with relative paths instead of absolute paths

**Solution:** Check that images in `static/img/` are referenced as `/img/filename.png` (with leading slash)

### Issue 3: 404 on Page Refresh

**Cause:** Vercel routing configuration

**Solution:** This is already handled by Docusaurus, but if you encounter issues, add to `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "installCommand": "npm install",
  "framework": "docusaurus",
  "devCommand": "npm start",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Issue 4: Build Timeout

**Cause:** Large dependencies or slow build

**Solution:**
- Vercel free tier has 45-minute build limit (you're well under this)
- If needed, upgrade to Pro plan or optimize build

### Issue 5: Environment Variables Not Working

**Cause:** Frontend trying to access backend environment variables

**Solution:**
- Frontend (Docusaurus) is **static** - it can't access server-side env vars
- Only use env vars prefixed with `REACT_APP_` if needed
- For API keys, deploy backend separately (see below)

---

## Post-Deployment Verification

### 1. Check Deployment Status
- Go to Vercel dashboard
- Check "Deployments" tab
- Ensure status is "Ready"

### 2. Test Live Site
Visit your Vercel URL and verify:
- [ ] Homepage loads correctly
- [ ] Navigation works (Textbook, Course Overview, Capstone)
- [ ] Images display properly
- [ ] 3D robot model loads (if applicable)
- [ ] Dark mode toggle works
- [ ] Mobile responsive design works

### 3. Check Browser Console
- Open DevTools (F12)
- Look for any errors in Console tab
- Check Network tab for failed requests

---

## Optional: Deploy Backend API

> [!NOTE]
> The chatbot feature requires a backend API. If you want this to work on the live site, you need to deploy the `/api` folder separately.

### Deploy Backend to Render.com

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `hakathon-I` repo

3. **Configure Service**
   - **Name:** `ai-startup-book-api`
   - **Root Directory:** `api`
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`

4. **Add Environment Variables**
   ```
   GEMINI_API_KEY=your_actual_key
   QDRANT_URL=your_qdrant_url
   QDRANT_API_KEY=your_qdrant_key
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment
   - Copy the URL (e.g., `https://ai-startup-book-api.onrender.com`)

6. **Update Frontend**
   - Edit `src/components/ChatBot/index.tsx`
   - Update API endpoint to your Render URL
   - Commit and push to trigger Vercel redeploy

---

## Update README with Live URLs

After successful deployment:

```bash
# Edit README.md and update these sections:
# - Line 5: Live Demo badge
# - Line 271: Demo link

git add README.md
git commit -m "docs: Update README with live deployment URLs"
git push
```

---

## Troubleshooting Commands

```bash
# Test build locally
npm run build

# Serve production build locally
npm run serve

# Check for TypeScript errors
npm run typecheck

# Clear Docusaurus cache
npm run clear

# View Vercel deployment logs
vercel logs
```

---

## Success Criteria ✓

Your deployment is successful when:
- [x] Build completes without errors
- [ ] Vercel deployment shows "Ready" status
- [ ] Live site loads at your Vercel URL
- [ ] All pages are accessible
- [ ] Images and assets load correctly
- [ ] No console errors in browser
- [ ] Mobile responsive design works

---

## Next Steps

1. **Test the live site thoroughly**
2. **Capture screenshots** (use `capture_screenshots.js`)
3. **Record demo video** (see `DEMO_SCRIPT.md`)
4. **Update README** with live URLs
5. **Submit to hackathon** with:
   - GitHub repo URL
   - Live demo URL
   - Demo video link

---

## Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Docusaurus Deployment:** https://docusaurus.io/docs/deployment
- **Vercel Support:** https://vercel.com/support

---

**Good luck with your deployment! 🚀**
