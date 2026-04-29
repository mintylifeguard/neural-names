# Neural Names — Setup Guide

Your project files are ready. Follow these steps to see it running in your browser and get it live on the internet.

---

## Step 1: Open the project in VS Code

1. Open VS Code
2. Go to **File → Open Folder**
3. Navigate to your Google Drive → Claude → `neural-names` folder
4. Click **Open**

You should see four items in the file explorer on the left:
```
neural-names/
├── index.html
├── style.css
├── app.js
└── data/
    └── figures.json
```

---

## Step 2: Install Live Server

Because the app fetches `figures.json` as a file, it needs a local web server to work correctly. VS Code makes this easy.

1. Click the **Extensions** icon in the left sidebar (looks like four squares)
2. Search for **Live Server**
3. Click **Install** on the one by Ritwick Dey
4. Wait for it to install (takes ~10 seconds)

---

## Step 3: Run the app locally

1. In VS Code, click on `index.html` in the file explorer to open it
2. Right-click anywhere inside the file
3. Select **Open with Live Server**
4. Your browser will open automatically at `http://127.0.0.1:5500`

You should see Neural Names with all 25 figure cards. Photos will load in over the next few seconds as Wikipedia responds.

---

## Step 4: Set up GitHub for free hosting

### 4a. Create a GitHub repository

1. Go to [github.com](https://github.com) and sign in as `mintylifeguard`
2. Click the **+** icon (top right) → **New repository**
3. Repository name: `neural-names`
4. Set to **Public** (required for free GitHub Pages)
5. Leave everything else unchecked
6. Click **Create repository**

### 4b. Publish from VS Code

VS Code has Git built in and connects directly to GitHub.

1. In VS Code, click the **Source Control** icon in the left sidebar (looks like a branching diagram)
2. Click **Publish to GitHub** (you may be prompted to sign in to GitHub — do so)
3. Select **Publish to GitHub public repository**
4. VS Code will push all your files to GitHub

### 4c. Enable GitHub Pages

1. Go to your repository: `github.com/mintylifeguard/neural-names`
2. Click **Settings** (top menu of the repo)
3. In the left sidebar, click **Pages**
4. Under "Branch", select **main** and click **Save**
5. Wait about 60 seconds

### 4d. Visit your live site

Your app will be live at:

**https://mintylifeguard.github.io/neural-names**

Bookmark this — it works on your phone, your desktop, or any browser anywhere in the world. Free forever.

---

## Updating the site later

Whenever you make changes to your files in VS Code:

1. Go to Source Control (the branching icon)
2. Type a short description of what you changed (e.g., "add 5 new figures")
3. Click the **✓ Commit** button
4. Click **Sync Changes** (or the cloud/push icon)

GitHub Pages updates within about 30 seconds.

---

## Troubleshooting

**Cards show but no photos load**
→ This is normal if you're opening index.html by double-clicking. Use Live Server instead (Step 3).

**"Could not load data" error**
→ Same issue — you need Live Server running, not a raw file:// URL.

**GitHub Pages shows a blank page or 404**
→ Make sure the repo is Public, and check that Pages is set to deploy from the `main` branch. It can take up to 2 minutes on first deploy.

---

## What's next (Phase 2)

Once you're comfortable with this phase, we'll add:
- Multiple quiz modes (Who Am I?, multiple choice, match the connection)
- Score tracking
- Adaptive spaced repetition

Let Claude know when you're ready and we'll build Phase 2 together.
