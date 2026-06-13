# 🧵 Garment Costing Android App
### Woven Fabric Company · French Terrain

A full-featured Android garment costing application built with React Native (Expo).
Automated APK builds via GitHub Actions — no local Android Studio required.

---

## 📱 Features

| Feature | Description |
|---------|-------------|
| 📋 Costing Sheet | Full P&L waterfall — Revenue → Material → CM1 → CM2 → EBITDA → Net |
| 📦 Trims BOM | Domestic + Import trims with live calculations |
| 📋 History | Save & reload any past costing with full details |
| 📧 Email | Send costing reports to recipients |
| 📊 Summary | Full order-level P&L table |
| 🗂 Matrix (Admin) | Edit all dropdown options — password protected |
| ⚙ Formulas (Admin) | Edit all calculation formulas — password protected |
| 🔐 Admin Login | Password: `FT@Admin2024` (changeable in app) |

---

## 🚀 STEP-BY-STEP: Build APK via GitHub Actions

### STEP 1 — Create a GitHub Account
1. Go to **https://github.com**
2. Click **Sign Up** — create a free account
3. Verify your email

---

### STEP 2 — Create a New Repository
1. Click the **+** button (top right) → **New repository**
2. Repository name: `garment-costing-app`
3. Set to **Private** (recommended)
4. Click **Create repository**

---

### STEP 3 — Upload the Project Files
You need to upload ALL these files to your repository:

**Option A — GitHub Website (easiest):**
1. In your new repository, click **uploading an existing file**
2. Drag and drop all project files
3. Keep the folder structure exactly as shown below
4. Click **Commit changes**

**Required folder structure:**
```
garment-costing-app/
├── .github/
│   └── workflows/
│       └── build-apk.yml       ← GitHub Actions workflow
├── src/
│   ├── context/
│   │   └── AppContext.js
│   ├── components/
│   │   └── UIComponents.js
│   ├── data/
│   │   └── masterData.js
│   ├── screens/
│   │   ├── CostingScreen.js
│   │   ├── BomScreen.js
│   │   ├── HistoryScreen.js
│   │   ├── EmailScreen.js
│   │   ├── SummaryScreen.js
│   │   ├── MatrixScreen.js
│   │   └── FormulaScreen.js
│   └── utils/
│       ├── calculations.js
│       ├── storage.js
│       └── theme.js
├── assets/
│   ├── icon.png                ← App icon (1024×1024 px)
│   ├── splash.png              ← Splash screen (1284×2778 px)
│   └── adaptive-icon.png      ← Android adaptive icon (1024×1024 px)
├── App.js
├── app.json
├── eas.json
├── babel.config.js
└── package.json
```

**Option B — Git command line:**
```bash
git init
git add .
git commit -m "Initial commit: Garment Costing App"
git remote add origin https://github.com/YOUR_USERNAME/garment-costing-app.git
git push -u origin main
```

---

### STEP 4 — Add GitHub Secrets (for Release APK signing)

> **Note:** The Debug APK builds automatically without any secrets.
> Secrets are only needed for a signed Release APK.

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret** and add:

| Secret Name | Value | Required? |
|-------------|-------|-----------|
| `EXPO_TOKEN` | Your Expo account token (see below) | Optional |
| `ANDROID_KEYSTORE_BASE64` | Your keystore file in base64 (see below) | Optional (for signed APK) |
| `ANDROID_KEY_ALIAS` | Your key alias | Optional |
| `ANDROID_KEY_PASSWORD` | Your key password | Optional |
| `ANDROID_STORE_PASSWORD` | Your keystore password | Optional |

**How to get EXPO_TOKEN:**
```
1. Go to https://expo.dev
2. Sign up / Log in
3. Go to Account Settings → Access Tokens
4. Create a new token → copy it
```

**How to create a Keystore (for signed APK):**
```bash
# Run this on your computer (needs Java installed)
keytool -genkey -v -keystore garment-costing.keystore \
  -alias garment-costing-key \
  -keyalg RSA -keysize 2048 \
  -validity 10000

# Convert to base64 for GitHub Secret:
# Windows: certutil -encode garment-costing.keystore keystore.b64
# Mac/Linux: base64 garment-costing.keystore
```

---

### STEP 5 — Trigger the Build
The build runs automatically when you push to `main`. To run manually:

1. Go to your repository on GitHub
2. Click **Actions** tab
3. Click **Build Android APK** (left sidebar)
4. Click **Run workflow** → **Run workflow**
5. Wait 5-15 minutes for the build to complete ☕

---

### STEP 6 — Download Your APK
**After the build succeeds:**

1. Click on the completed workflow run
2. Scroll down to **Artifacts** section
3. Click **GarmentCosting-APK-[number]** to download
4. Extract the ZIP → you get the `.apk` file

**OR** if building on `main` branch:
1. Go to **Releases** (right sidebar of repository)
2. Find the latest release
3. Download the `.apk` from **Assets**

---

### STEP 7 — Install on Android Phone
1. Transfer the `.apk` file to your Android phone
   - Email it to yourself, or
   - Copy via USB cable, or
   - Upload to Google Drive and open on phone
2. On your phone: **Settings → Security → Install Unknown Apps**
3. Allow installation from your file manager/browser
4. Open the `.apk` file → tap **Install**
5. Open **Garment Costing** app 🎉

---

## 🔄 Updating the App
1. Make changes to the code files
2. Push to GitHub (or upload new files)
3. GitHub Actions automatically rebuilds the APK
4. Download the new APK and install over the old one

---

## 📁 Create Simple Placeholder Assets

You need 3 image files in the `assets/` folder.
If you don't have them, create simple colored PNG files:

**Quick way (online):**
1. Go to **https://placeholder.com**
2. Create 1024×1024 maroon (`#7B1E3E`) square → save as `icon.png`
3. Create 1024×1024 maroon square → save as `adaptive-icon.png`
4. Create 1284×2778 maroon image → save as `splash.png`

---

## 🛠 Local Development (Optional)

If you want to run on your computer:

```bash
# Install Node.js from https://nodejs.org

# Install dependencies
npm install

# Start Expo development server
npm start

# Press 'a' to open Android emulator
# Or scan QR code with Expo Go app on your phone
```

---

## 🔐 Admin Access

Default admin password: **`FT@Admin2024`**

To change it:
1. Open app → tap **🔐 Admin** button (top right header)
2. Enter current password
3. Go to **⚙ Formulas** tab → **Change Admin Password** section

---

## 📞 Build Troubleshooting

| Problem | Solution |
|---------|----------|
| Build fails: "Missing assets" | Add `icon.png`, `splash.png`, `adaptive-icon.png` to `assets/` folder |
| Build fails: "Module not found" | Run `npm install` locally and push `package-lock.json` |
| APK installs but crashes | Check that all screen files are uploaded correctly |
| "EXPO_TOKEN invalid" | Regenerate token at expo.dev → Account Settings |
| Build takes too long | Normal — first build takes 10-15 min, subsequent builds are faster |

---

## 📊 Build Time Reference

| Build Type | Approximate Time |
|------------|-----------------|
| First ever build | 12–18 minutes |
| Subsequent builds | 6–10 minutes |
| With cache | 4–7 minutes |

---

*Woven Fabric Company · French Terrain Garment Costing System*
*Built with React Native (Expo) + GitHub Actions*
