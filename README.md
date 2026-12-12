# ColorMatch

A minimal React Native (Expo) app that scans a piece of clothing with the phone's back camera, detects its color, and suggests matching colors for the other garment half — tailored for men's or women's palettes, with optional blazer + tie suggestions.

## What's new in v5

- **Garment-aware suggestions.** After the color locks, tap a silhouette to say whether you scanned an upper or lower garment. The app then suggests the counterpart (e.g. scan a navy trouser → it recommends shirts that pair with navy, not more trousers).
- **Blazer + tie row.** On the Home screen (men only), check "Include blazer + tie" to get an extra set of jacket and tie suggestions on every result.
- **Research-refined pairings.** Men's suit/shirt/tie combos informed by Black Lapel, The Tie Bar, and Men's Wearhouse. Women's pairings informed by Who What Wear's 2026 color combinations plus the trending "expensive-looking couple pair" styling.
- **GitHub Actions APK build.** Push to `main` → CI builds a debug APK and attaches it to a rolling GitHub Release.

## How to push this to your `colormatch` GitHub repo

From inside this extracted folder:

```bash
# 1. Initialise git (skip if already a repo)
git init -b main
git add .
git commit -m "ColorMatch v5 — garment-aware matching + blazer/tie"

# 2. Link to your GitHub repo (replace YOUR_USERNAME)
git remote add origin https://github.com/chestnumber2-lab/colormatch.git

# 3. Push
git push -u origin main
```

If the remote already exists (you've pushed before):

```bash
git add .
git commit -m "ColorMatch v5 — garment-aware matching + blazer/tie"
git push
```

Within ~15 minutes of the push, go to the repo's **Actions** tab. You'll see a run called "Build Android APK". When it's done:
- Grab the APK from the run's **Artifacts** section, OR
- Go to the repo's **Releases** page — a rolling `latest` prerelease carries the APK.

Transfer to your iQOO, enable "Install unknown apps" for your file manager, open the APK, install.

## Local development (unchanged)

```bash
npm install
npx expo start
```

Scan QR with Expo Go.

## File layout

```
ColorMatchApp/
├── .github/workflows/build-apk.yml    ← CI that builds the APK
├── App.js                             ← routes: home → scanner → picker → results
├── app.json
├── package.json                       ← now includes react-native-svg
├── babel.config.js
└── src/
    ├── screens/
    │   ├── HomeScreen.js              ← + blazer/tie checkbox (men)
    │   ├── ScannerScreen.js
    │   ├── GarmentPickerScreen.js     ← NEW: upper/lower silhouette picker
    │   └── ResultsScreen.js           ← + blazer + tie rows
    ├── components/
    │   ├── ColorChip.js
    │   ├── ScanReticle.js
    │   ├── GenderToggle.js
    │   └── BodySilhouette.js          ← NEW: SVG silhouettes
    ├── utils/
    │   ├── colorMath.js
    │   ├── colorDetection.js
    │   ├── colorNaming.js
    │   └── colorMatching.js           ← now takes gender + scannedPart + includeBlazerTie
    └── data/
        ├── namedColors.js             ← + burgundy/oxblood/gold/silver tie shades
        └── matches.js                 ← REWRITTEN: upperFromLower / lowerFromUpper / blazer / tie
```

## User flow

1. **Home** — pick Men / Women, optionally tick "Include blazer + tie", tap **SCAN**
2. **Scanner** — camera opens, auto-torch in low light, color locks when stable
3. **Garment picker** — tap the upper-body or lower-body silhouette
4. **Results** — detected color + a grid of counterpart matches, plus optional blazer/tie rows

## Research sources for the pairing data

- Black Lapel — "Suit, Shirt and Tie Color Pairing"
- The Tie Bar — "How to Mix & Match Your Suit Colors"
- Men's Wearhouse — Grey & Black suit style guides
- Who What Wear — "Spring 2026 Colour Combinations"
- StyleGenAI Instagram — "Couple Color Pairs that look expensive" reel

## Known limitations

Same as before: white balance drift, bold patterns, and iridescent fabrics still cause noise. Natural daylight remains the most accurate scanning condition.
