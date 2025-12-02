# 🚀 Deployment Guide (GitHub + Vercel)

**Time Estimate:** 10-15 minutes

## Prerequisites
- GitHub account
- Vercel account (sign up with GitHub)

## Step 1: Push to GitHub (5 mins)

### 1.1 Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `ai-startup-book` (or `hakathon-I`)
3. Description: "AI-Native Robotics Education Platform - Panaversity Hackathon"
4. **Keep it Public** (for judges to see)
5. **DO NOT** check "Initialize with README" (we already have one)
6. Click "Create repository"

### 1.2 Push Your Code
GitHub will show you commands. Run these in your terminal:

```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-startup-book.git
git branch -M main
git push -u origin main
```

**Replace `YOUR_USERNAME`** with your actual GitHub username.

---

## Step 2: Deploy Frontend to Vercel (5 mins)

### 2.1 Sign Up / Login
1. Go to https://vercel.com
2. Click "Sign Up" or "Login"
3. Choose "Continue with GitHub"

### 2.2 Import Project
1. Click "Add New..." → "Project"
2. Find your `ai-startup-book` repository
3. Click "Import"

### 2.3 Configure Build Settings
Vercel should auto-detect Docusaurus. Verify these settings:
- **Framework Preset:** Docusaurus
- **Root Directory:** `./` (leave as is)
- **Build Command:** `npm run build`
- **Output Directory:** `build`
- **Install Command:** `npm install`

### 2.4 Add Environment Variables (CRITICAL!)
Click "Environment Variables" and add:
- **DO NOT** add API keys here (frontend doesn't need them)
- The backend runs separately (you'll need to deploy it to Render/Railway later if needed)

### 2.5 Deploy
1. Click "Deploy"
2. Wait 2-3 minutes
3. You'll get a URL like: `https://ai-startup-book.vercel.app`

---

## Step 3: Update README with Live URL

After deployment, copy your Vercel URL and run:
```bash
# Open README.md and replace the placeholder URLs
# Line 5: [![Live Demo](...)](YOUR_VERCEL_URL_HERE)
# Line 271: [Demo](YOUR_VERCEL_URL_HERE)
```

Then commit and push:
```bash
git add README.md
git commit -m "Update README with live deployment URL"
git push
```

---

## Step 4: (Optional) Deploy Backend to Render

If you want the **chatbot to work on the live site**, you need to deploy the backend too:

1. Go to https://render.com
2. Create a new "Web Service"
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `api`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables:**
     - `GEMINI_API_KEY`: (your key)
     - `QDRANT_HOST`: (your Qdrant URL)
     - `QDRANT_API_KEY`: (your key)
5. Deploy and get the URL (e.g., `https://ai-startup-backend.onrender.com`)
6. Update `src/components/ChatBot/index.tsx` line 70:
   ```tsx
   const res = await fetch("https://YOUR_RENDER_URL/chat", {
   ```
7. Redeploy to Vercel

---

## ✅ Verification

After deployment:
1. Visit your Vercel URL
2. Check that the homepage loads
3. Check that images appear
4. (Optional) Test chatbot if you deployed backend

---

## 📝 For Your Hackathon Submission

Copy these URLs:
- **GitHub Repo:** `https://github.com/YOUR_USERNAME/ai-startup-book`
- **Live Demo:** `https://ai-startup-book.vercel.app` (or your custom URL)
- **Demo Video:** (Upload to YouTube and paste link in README)
