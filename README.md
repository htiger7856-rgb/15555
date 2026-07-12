# Asad Software Master — Sales Dashboard (PWA)

A group-wise sales dashboard: customer, product, area and discount/return analysis — installable as an app on your phone (Progressive Web App).

This is a **standalone, self-contained app**. It does not connect to, read from, or share data with any other system, app, or previous version. All data lives only inside this app, only on your own device.

## Files

```
index.html         the app itself
manifest.json       app name, icons, theme colors (needed for "Install App")
sw.js                service worker (enables offline use)
icon-192.png         app icon (192x192)
icon-512.png         app icon (512x512)
```

All five files are required together — the app will still open with just `index.html`, but the browser won't offer a proper "Install App" option without `manifest.json`, `sw.js`, and the icon files.

## Works fully offline

The service worker now caches everything the app needs the first time you open it with an internet connection — including the ZIP/Excel/PDF libraries and the app font, not just the page itself. After that first load, the app (including uploading data, viewing every dashboard tab, and exporting to Excel/PDF) keeps working with no internet connection at all.

What to do if it still won't open offline:

1. Open the app **once while online** after installing/deploying it, and let it fully load. This lets the service worker download and store everything it needs.
2. Make sure you're opening it from the same URL/address each time (not a different link or a fresh copy of the files).
3. If you're testing right after updating these files, close the app fully and reopen it once online first, so the new service worker takes over from the old one.

## Deploy (GitHub Pages)

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Source**, select the branch (usually `main`) and root folder `/`.
4. Save. GitHub gives you a URL like `https://<username>.github.io/<repo>/`.
5. Wait 1–2 minutes for the first deploy, then open that URL.

## Deploy (Netlify — alternative)

1. Go to [netlify.com/drop](https://app.netlify.com/drop).
2. Drag the **whole folder** (not individual files one by one) — all 5 items above must go together.
3. Netlify gives you a live URL.

## Verify it worked

Open these URLs directly in your browser:

- `<your-url>/manifest.json` → should show JSON, not "Page not found"
- `<your-url>/icon-192.png` → should show the app icon

If either 404s, the upload is incomplete — redeploy with all files included.

## Install on phone

1. Open the live URL in Chrome (Android) or Safari (iOS).
2. Tap the menu (⋮ on Chrome, Share on Safari).
3. Tap **"Add to Home Screen"** / **"Install App"**.
4. If Chrome only offers a plain "Create Shortcut" with a generic icon, `manifest.json` isn't loading — recheck the step above.

Once installed, the app opens full-screen like a native app and keeps working offline.

## Data & privacy

- No backend, no server, no accounts. You upload your own sales files (INV, CUST, STOK) directly in the app.
- The product→group mapping is preloaded and stored locally on your device.
- Everything — uploaded data and the group mapping — is saved only in your browser's local storage on your own device, under keys unique to this app (`asadmaster_*`), so it can never mix with data from any other app or an older version of this system.
- Nothing is uploaded anywhere or shared with anyone. Uninstalling the app or clearing site data removes it completely.
