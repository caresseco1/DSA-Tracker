# DSA Revision Tracker

A beautiful, feature-rich web app for tracking your DSA practice with spaced repetition.

## 🚀 Getting Started

### Option 1 — VS Code Live Server (recommended)
1. Install the **Live Server** extension in VS Code
   - Open Extensions (`Ctrl+Shift+X`), search "Live Server" by Ritwick Dey, install it
2. Open the `dsa-tracker` folder in VS Code
3. Right-click `index.html` → **"Open with Live Server"**
4. App opens at `http://127.0.0.1:5500`

### Option 2 — Python server (no extension needed)
```bash
cd dsa-tracker
python -m http.server 8080
# Open http://localhost:8080
```

### Option 3 — Node.js serve
```bash
npx serve .
```

> ⚠️ **Do NOT open `index.html` directly as a file** (file:// protocol).  
> Google Fonts and icons need a local server to load correctly.

---

## ✨ Features

| Feature | Details |
|---|---|
| Add questions | Name, platform, difficulty, tags, confidence, complexity, approach, mistakes |
| Spaced repetition | Auto-calculates next revision date by confidence level |
| Color coding | Red (weak) / Amber (medium) / Green (strong) |
| Revise Now badge | Highlights overdue questions |
| Dashboard stats | Total, weak, strong, due today |
| Search & filter | By name, confidence, platform, topic, difficulty |
| Sort | By newest, next revision, confidence, name |
| Edit & delete | Full CRUD for all questions |
| Mark as revised | One-click update to today |
| Detail modal | View approach, mistakes, complexities, link |
| Export / Import | JSON backup and restore |
| Dark / Light mode | Persisted in localStorage |
| Problem links | Optional direct link to LeetCode/GFG/etc. |

---

## 📅 Revision Schedule

| Confidence | Next revision |
|---|---|
| 1 — Very weak | +2 days |
| 2 — Weak | +3 days |
| 3 — Medium | +5 days |
| 4 — Strong | +7 days |
| 5 — Mastered | +10 days |

---

## 📁 File Structure

```
dsa-tracker/
├── index.html    ← App structure
├── style.css     ← All styles + dark/light themes
├── app.js        ← All logic (storage, render, filters)
└── README.md     ← This file
```

---

## 💾 Data Storage

All data is saved in your browser's `localStorage` under key `dsa_tracker_v3`.  
Use **Export** to download a JSON backup anytime.  
Use **Import** to restore or merge data (won't overwrite duplicates).
