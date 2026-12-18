<div align="center">

<h1>🛡️ Veto</h1>

<p><strong>Dormant, Zero-Trust Android Recovery &amp; Anti-Theft — Built for What Google Find Hub Misses</strong></p>

<p>
  <a href="https://github.com/neubofy/Veto/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-2563EB?style=for-the-badge" alt="License: GPLv3" /></a>
  <a href="https://github.com/neubofy/Veto"><img src="https://img.shields.io/github/stars/neubofy/Veto?style=for-the-badge&color=F59E0B" alt="GitHub Stars" /></a>
  <a href="https://github.com/neubofy/Veto/releases"><img src="https://img.shields.io/badge/Android-7.0%2B-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android 7.0+" /></a>
  <a href="https://kotlinlang.org"><img src="https://img.shields.io/badge/Kotlin-Android-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white" alt="Kotlin" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-Next.js-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://veto.neubofy.in"><img src="https://img.shields.io/badge/Dashboard-veto.neubofy.in-10B981?style=for-the-badge" alt="Web Dashboard" /></a>
</p>

<p>
  <a href="https://github.com/neubofy/Veto/releases"><strong>Download APK</strong></a> &nbsp;·&nbsp;
  <a href="https://veto.neubofy.in"><strong>Web Dashboard</strong></a> &nbsp;·&nbsp;
  <a href="https://neubofy.in"><strong>Neubofy</strong></a> &nbsp;·&nbsp;
  <a href="https://booking.neubofy.in"><strong>Book a 1:1 with Me</strong></a>
</p>

</div>

---

## 👋 Hey, I'm Pawan Washudev — Why I Built Veto

Veto is a **completely free, open-source (GPLv3)** Android recovery and anti-theft app I built at **[Neubofy](https://neubofy.in)**.

Most anti-theft apps on Android suffer from the same flaws: they drain your battery by polling GPS all day, upload your private photos to a third-party server, or go completely useless the moment mobile data or GPS is turned off.

Veto stays **100% dormant until a command hits your phone**—no constant background trackers, no ads, and no subscription paywalls.

> [!NOTE]
> **Origin & Credit:** Veto started as a heavy modification of **[fmd-android](https://gitlab.com/fmd-foss/fmd-android)** on GitLab by the `fmd-foss` team. A huge amount of foundational engineering belongs to those original developers. I forked and reworked it because the original setup felt too heavy and complex for everyday users, then built the features I actually wanted on my own phone: an encrypted multi-account web dashboard, private Google Drive media capture, smart auto-triggered Theft Mode, an unstoppable 100%-volume siren, and on-demand GPS.

---

## 🚀 What Makes Veto Different

### 1. A Web Dashboard Built for Borrowing a Friend's Phone
When you lose your phone, you're rarely sitting at your own laptop—you're borrowing a friend's phone. Google Find Hub forces you to sign into your main Google account in their browser, fight 2FA, and worry about leaving your account logged in.

I built Veto's dashboard for that exact situation:
- **Log in once, then sign out of Google:** Authorize your Veto device account in your friend's browser, then sign your Google account completely out of the browser. Veto keeps its own isolated session locally.
- **Multi-account switching:** Keep multiple dedicated device accounts ready in one browser and switch between them instantly.
- **Your friend still can't touch your phone:** Every command and response is end-to-end encrypted with your **PIN**, which is kept only in memory and requested again on every refresh. Even with the tab open on their phone, they can't trigger commands or read your history.

### 2. Not With a Friend? Control Everything from *Anyone's* Phone (Even If You Forgot Your Number)
You don't need your laptop, your own browser, or even a friend nearby to recover your phone:
- **Borrow any stranger's phone for SMS:** Just ask someone nearby to send a quick SMS to your phone. Every single feature Veto offers on the web dashboard works over plain SMS too—no internet required.
- **Forgot your own mobile number? Just DM yourself:** Even if you can't remember your phone number in a panic, you won't forget your **Telegram username** (and **WhatsApp** is rolling out usernames too) or your handle on another messaging app. Just DM your phone with a command—once Veto verifies your auth/PIN, it executes the command and replies straight from your phone.
- **Easy to remember:** Every command is short, plain English, and works the same way across Web, SMS, and messaging apps.

### 3. Smart, Auto-Triggered Theft Mode (`veto theft`)
Most apps wait until you realize your phone is missing. Veto's Theft Mode triggers **automatically** and behaves like a real-world recovery tool:
- **Auto-triggers** when your **SIM card is removed** or someone hits your **wrong lock-screen PIN limit** (or trigger it manually anytime).
- **Survives force restarts:** Built to resume automatically if a thief force-reboots your device.
- **Deters thieves, saves battery for recovery:** Separates **bad events** (motion, walking steps, pocket pull, unplugged charger, screen turned on, USB attached, airplane mode) from **good events** (plugged into a charger and left undisturbed).
- **Smart with Good Samaritans & family:** If a family member, police officer, hotel staff, or honest stranger finds your phone—or a relative accidentally triggers it while swapping a SIM—leaving it plugged in and undisturbed keeps it quiet and charged so it stays alive until you get it back. The second someone unplugs or moves it, the deterrent fires right back up.
- **Auto-cancels when you take control:** Once your phone is reachable and you send another command (like `locate` or `stats`), Theft Mode stops automatically to preserve battery while you recover it manually.

### 4. Unstoppable 100% Volume Siren (`veto ring`)
Set a loud siren ringtone inside Veto, and whenever you send `veto ring`:
- Cuts straight through **Do Not Disturb**, **Silent**, **Vibrate**, and **0% alarm volume**.
- Runs a continuous loop forcing alarm volume back to **100%** so pressing Volume Down won't silence it.
- Runs for up to **30 minutes** (`veto ring 1800`).

### 5. Ghost Media Capture Straight to *Your* Google Drive
Instead of uploading your private photos to some company's server, Veto saves **photos, custom-duration audio, and video** straight into your own Google Drive (`Veto/veto photo`, `veto audio`, `veto video`):
- **Strictly private:** Even if someone gets the Drive link, they can't open it unless they're signed into your Google account.
- **Stealth locked-screen photo:** Wakes the screen like a normal incoming notification with zero notification banner.
- **Custom quiet audio (`5`–`300`s):** Choose any recording length from 5 seconds to 5 minutes.
- **Background video:** Capture a 30-second front or rear video with optional flash and audio.

### 6. On-Demand GPS Without 24/7 Tracking
Like keeping GPS off all day so other apps can't track you? Run one ADB command once:

```bash
adb shell pm grant com.neubofy.veto android.permission.WRITE_SECURE_SETTINGS
```

Leave GPS **off** daily. When you send `veto locate` or `veto gps on`, Veto flips GPS on remotely only when you need it.

### 7. Thief SIM Number & Full Device Telemetry (`veto stats`)
If a thief puts their own SIM card into your phone, `veto stats` pulls the **active SIM phone number(s)** and carrier along with your device model, Android version, battery %, IP addresses, and nearby Wi-Fi networks.

---

## ⚡ Command Reference

Send commands from the **Web Dashboard**, via **SMS** (`veto <PIN> <command>`, or `veto <command>` from an allowlisted contact), or by **DMing your phone on messaging apps** (Telegram, WhatsApp, Signal, Matrix, etc.).

| Command | What It Does |
| :--- | :--- |
| `veto locate` | Turns on GPS (with ADB permission) and sends coordinates, accuracy, and battery %. |
| `veto theft [end]` | Starts or stops Theft Mode (lock, DND off, GPS on, locate, sensor monitoring). |
| `veto ring [secs]` | Unstoppable 100%-volume siren bypassing DND/silent (max `1800`s). |
| `veto lock [msg]` | Locks immediately via Device Admin and displays an optional lock-screen message. |
| `veto photo [front\|back] [flash]` | Captures a locked-screen photo and uploads it straight to your Google Drive. |
| `veto audio [5-300]` | Records quiet background audio (default `30`s) to your Google Drive. |
| `veto video [front\|back] [flash]` | Records a 30s background video to your Google Drive. |
| `veto stats` | Sends model, OS, battery %, carrier, **SIM phone number(s)**, IPs, and Wi-Fi SSIDs. |
| `veto flash [on\|off]` | Toggles or blinks the flashlight to help spot your phone. |
| `veto gps [on\|off]` | Toggles location services remotely (requires ADB `WRITE_SECURE_SETTINGS`). |
| `veto nodisturb [on\|off]` | Turns Do Not Disturb on or off. |
| `veto ringermode [normal\|vibrate\|silent]` | Switches the phone's ringer profile. |
| `veto help` | Replies with the full command list. |

---

## 📡 Four Independent Control Channels

| Channel | Best Used When |
| :--- | :--- |
| **Web Dashboard (FCM)** | You want fast, encrypted remote control with interactive maps and Google Drive links. |
| **Offline SMS** | Your phone has zero mobile data or Wi-Fi—send from any nearby phone over cellular SMS. |
| **Messaging App DMs** | You forgot your phone number—DM your Telegram/WhatsApp/Signal/Matrix handle and get inline replies. |
| **In-App Sandbox** | You want to test every command and permission on your own phone before you ever lose it. |

---

## 🔒 Security & Privacy

- **End-to-End Encrypted Web Channel:** Commands and responses are encrypted client-side using **AES-256-GCM** with keys derived via **PBKDF2-HMAC-SHA256** (100,000 iterations) from your PIN and Firebase UID.
- **Locked-Down Firestore Rules:** Clients can only read their own `users/{uid}` and `command_history` documents; all writes go through verified Firebase Admin SDK API routes.
- **Your Media Stays Yours:** Captures upload directly to your own Google Drive using the narrow `drive.file` scope.
- **Zero Ads:** No ad SDKs. The Android app uses Firebase Crashlytics for crash diagnostics, and the hosted dashboard uses Vercel Analytics.

<details>
<summary><strong>🛠️ Tech Stack &amp; Project Layout</strong></summary>

<br />

| Layer | Technologies |
| :--- | :--- |
| **Android App (`app/`)** | Kotlin, Android XML + ViewBinding, Material 3, CameraX, WorkManager, `EncryptedSharedPreferences`, Gson, Firebase (Auth, FCM, Firestore, Crashlytics), Google Drive REST API (`drive.file`) |
| **Web Dashboard (`website/`)** | Next.js (App Router), TypeScript, React 19, Firebase Client &amp; Admin SDKs, Web Crypto API, Vercel |

</details>

<details>
<summary><strong>🏗️ Self-Hosting &amp; Building from Source</strong></summary>

<br />

```bash
git clone [https://github.com/neubofy/Veto.git](https://github.com/neubofy/Veto.git)
cd Veto
```

**Android App (`app/`):**
1. Open in Android Studio (JDK 17, Android SDK 36).
2. Create a Firebase project, register `com.neubofy.veto`, and place `google-services.json` inside `app/`.
3. Enable **Google Sign-In**, **Firestore**, and **Firebase Cloud Messaging**.
4. Build with:
   ```bash
   ./gradlew assembleDebug
   ```

**Web Dashboard (`website/`):**
1. Install dependencies:
   ```bash
   cd website
   npm install
   ```
2. Configure your Firebase Client and Firebase Admin environment variables (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, etc.).
3. Deploy `website/firestore.rules` to Firestore.
4. Run locally with `npm run dev` or deploy to Vercel.

</details>

---

## 🌐 Neubofy Links, Socials & 1:1 with Me

**Veto** is built by **Pawan Washudev** at **[Neubofy](https://neubofy.in)**.

| Platform | Link |
| :--- | :--- |
| **Veto Web Dashboard** | [veto.neubofy.in](https://veto.neubofy.in) |
| **Neubofy Website** | [neubofy.in](https://neubofy.in) |
| **Book a 1:1 with Me** | [booking.neubofy.in](https://booking.neubofy.in) |
| **GitHub** | [github.com/neubofy](https://github.com/neubofy) |
| **Instagram** | [@neubofy](https://instagram.com/neubofy) |
| **X / Twitter** | [@neubofy](https://x.com/neubofy) |
| **Facebook** | [@neubofy](https://facebook.com/neubofy) |
| **Telegram** | [t.me/neubofy](https://t.me/neubofy) |

---

## ✉️ Contact Emails

| Department | Email |
| :--- | :--- |
| **Support** | `support@neubofy.in` |
| **General Contact** | `contact@neubofy.in` |
| **Feedback** | `feedback@neubofy.in` |
| **Security & Incidents** | `incident@neubofy.in` |
| **Services** | `services@neubofy.in` |
| **Press & Media** | `press@neubofy.in` |
| **Legal** | `legal@neubofy.in` |
| **Direct / CEO** | `ceo@neubofy.in` |

---

## 🙏 Credits & License

- **License:** [GNU General Public License v3.0 (GPLv3)](https://github.com/neubofy/Veto/blob/main/LICENSE)
- **Attribution:** Built upon and heavily modified from [fmd-android](https://gitlab.com/fmd-foss/fmd-android) on GitLab. Full credit and appreciation to the `fmd-foss` team for their original open-source work.

<div align="center">

<p><strong>Made by Pawan Washudev &nbsp;·&nbsp; <a href="https://neubofy.in">Neubofy</a></strong></p>

<p>
  <a href="https://github.com/neubofy/Veto/commits/main"><img src="https://img.shields.io/github/last-commit/neubofy/Veto?label=Last%20Updated&style=flat-square" alt="Last Updated" /></a>
  <a href="https://github.com/neubofy/Veto/issues"><img src="https://img.shields.io/github/issues/neubofy/Veto?style=flat-square" alt="GitHub Issues" /></a>
</p>

</div>
