# Thali — offline meal planner

This folder is a complete offline app (a Progressive Web App). Once it is online and installed, it:

- works with no internet; everything saves on the device first,
- syncs between your Linux PC, iPhone and Android through **a hidden app folder in your own Google Drive**. The app can only see its own file there; it cannot see your other Drive files,
- installs like a normal app with its own icon.

Setup takes about 20–30 minutes once. All of it is free.

```
thali-pwa/
├── index.html            the app
├── config.js             ← you paste your Google client ID here (step 3)
├── sw.js                 makes it work offline
├── manifest.webmanifest  makes it installable
├── icons/                app icons
└── README.md             this guide
```

---

## Step 1 — Put it online with GitHub Pages (free)

Phones can only install the app, and Google only allows sign-in, from an `https://` address. GitHub Pages gives you one.

1. Sign in at <https://github.com> (create a free account if needed).
2. Click **+ → New repository**. Name it `thali`, set it to **Public**, tick **Add a README file**, then click **Create repository**.
3. In the new repo, click **Add file → Upload files**. Drag in **everything inside** this folder, including the `icons` folder. Click **Commit changes**.
   - Check that the repo shows `index.html` at the top level, not inside a `thali-pwa/` folder.
4. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. Wait 1–2 minutes and refresh. GitHub shows your address:
   `https://YOUR-GITHUB-USERNAME.github.io/thali/`

Open it once to check that the planner loads. Without sync, it already works on that device.

> The repository holds only the app's code. Your meals, spends and weight never go to GitHub.

---

## Step 2 — Create a Google sign-in for the app

The app needs its own *client ID* so Google knows which app is asking to use your Drive.

1. Go to <https://console.cloud.google.com> and sign in with the Google account you'll sync with.
2. **Create a project:** use the project picker at the top, then **New project**, name it `Thali`, and click **Create**. Make sure it's selected.
3. **Turn on the Drive API:** search the top bar for **Google Drive API**, open it, and click **Enable**.
4. **Set up the sign-in screen:** search for **Google Auth Platform** (in older menus: *APIs & Services → OAuth consent screen*), then click **Get started**.
   - App name: `Thali`. User support email: your Gmail.
   - Audience: **External**.
   - Contact email: your Gmail. Agree to the policy, then click **Create**.
5. **Add yourself as a tester:** go to **Audience → Test users → Add users**, enter your Gmail, and save.
   Leave the app in **Testing**. That's correct for personal use, and no Google review is needed.
6. **Allow the Drive app folder:** go to **Data Access → Add or remove scopes**. Filter for `drive.appdata`, tick
   `https://www.googleapis.com/auth/drive.appdata`, then click **Update → Save**.
   (Google classes this as *non-sensitive*, so no verification is required.)
7. **Create the client ID:** go to **Clients → Create client**.
   - Application type: **Web application**. Name: `Thali web`.
   - **Authorized JavaScript origins → Add URI:** `https://YOUR-GITHUB-USERNAME.github.io`
     Use the domain only: no `/thali`, and no slash at the end.
   - Click **Create**, then copy the **Client ID**. It ends in `.apps.googleusercontent.com`. You don't need the client secret.

Google says origin changes can take from 5 minutes to a few hours to take effect.

---

## Step 3 — Put the client ID into the app

**Option A (recommended, once for all devices):** in your GitHub repo, open `config.js`, click the ✏️ pencil, and paste the ID between the quotes:

```js
window.THALI_CONFIG = {
  googleClientId: "1234567890-abc123.apps.googleusercontent.com"
};
```

Click **Commit changes** and wait a minute for Pages to update.

**Option B:** open the app, go to **Preferences → Sync & backup**, paste the ID, and tap **Save**. You'd have to do this on each device.

---

## Step 4 — Install on each device

Open `https://YOUR-GITHUB-USERNAME.github.io/thali/` on each device:

| Device | How to install |
|---|---|
| **Linux PC** (Chrome / Chromium / Brave / Edge) | Click the **install icon** at the right end of the address bar, or **⋮ menu → Cast, save and share → Install page as app**. It then appears in your app launcher. Firefox can't install web apps, but works as a normal tab. |
| **Android** (Chrome) | **⋮ → Add to Home screen → Install** (or the **Install app** banner). |
| **iPhone** (Safari only) | **Share button → Add to Home Screen → Add**. On iOS, apps added from other browsers won't run offline. |

Open the installed app once while online so it can save itself for offline use.

---

## Step 5 — Turn on sync (once per device)

In the installed app: **Preferences → Sync & backup → Sign in with Google**.

- Choose your Google account. You'll see *"Google hasn't verified this app"*. That's expected for your own app in Testing mode: tap **Continue**, then allow access.
- After that, the app syncs automatically when you open it, a few seconds after each change, and when you come back online.
- Google's sign-in from a browser app lasts about **an hour**. After that the status at the top right says **"Tap to sync with Google"**. One tap refreshes it, usually without a password. Your data is always safe on the device in the meantime.

**How conflicts are handled:** if you change things on two devices before they sync, the most recently edited copy wins for settings and plans. Spends, weight entries and your own dishes from **both** devices are kept. Deletions carry over too.

---

## Step 6 — Bring over your data from the Claude version

1. In the Claude version, go to **Preferences → Move to the offline app → Copy my data**.
2. In the offline app, go to **Preferences → Sync & backup → Paste data**, paste, and tap **Import**.
3. Turn on sync (step 5) on that device first, so the imported data is what goes to Drive.

---

## Backups

**Preferences → Sync & backup → Download backup** saves a `.json` file. **Restore from file** loads one. A monthly backup to your Drive or PC is cheap insurance.

---

## Updating the app later

Edit the files in GitHub. Then open `sw.js` and change `const VERSION = "thali-v1"` to `"thali-v2"` (and so on), so installed copies fetch the new version. Installed apps update the next time they're opened online. You may need to close and reopen them twice.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Error 400: origin_mismatch` | The JavaScript origin in step 2.7 must be exactly `https://YOUR-GITHUB-USERNAME.github.io`. Wait a few minutes after fixing it. |
| `Access blocked` / `access_denied` | Add your Gmail under **Audience → Test users** (step 2.5). |
| Sign-in window doesn't appear | Allow pop-ups for the site, then tap **Sign in** again. |
| **iPhone:** sign-in window opens but doesn't come back to the app | iOS home-screen apps sometimes handle Google pop-ups badly. Try again. If it keeps failing, use **Download backup** on another device, save the file to Google Drive, then on the iPhone use **Restore from file** and pick it from the Files app → Google Drive. Do the reverse to send iPhone changes back. |
| Data vanished on iPhone after weeks unused | Safari can clear storage of sites you don't open for a long time. Use the **installed** home-screen app (it's protected), keep sync on, and keep a backup. |
| Changes not showing on another device | Check the status at the top right. If it says "Tap to sync", tap it on both devices. |
| App looks old after an update | Bump `VERSION` in `sw.js`, then close and reopen the app twice. |

**To remove the app's Drive access at any time:** go to <https://myaccount.google.com/permissions> → Thali → Remove access. The hidden file stays in Drive until you delete it under Drive → Settings → Manage apps → Thali → **Delete hidden app data**.
