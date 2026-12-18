<div align="center">

<img src="app/src/main/res/drawable/app_logo.png" alt="Veto Logo" width="84" />

# 🛡️ Veto

**Dormant, Zero-Trust Android Recovery & Anti-Theft — Built for What Google Find Hub Misses**

[[https://img.shields.io/badge/License-GPLv3-blue.svg]](https://github.com/neubofy/Veto/blob/main/LICENSE)
[[https://img.shields.io/github/stars/neubofy/Veto.svg]](https://github.com/neubofy/Veto)
[[https://img.shields.io/badge/Android-7.0%2B-3DDC84.svg]](https://github.com/neubofy/Veto/releases)
[[https://img.shields.io/badge/Kotlin-Android-7F52FF.svg]](https://kotlinlang.org)
[[https://img.shields.io/badge/TypeScript-Next.js-3178C6.svg]](https://www.typescriptlang.org)
[[https://img.shields.io/badge/Dashboard-veto.neubofy.in-green.svg]](https://veto.neubofy.in)

<p>
  <a href="https://github.com/neubofy/Veto/releases"><strong>Download APK</strong></a> •
  <a href="https://veto.neubofy.in"><strong>Web Dashboard</strong></a> •
  <a href="https://neubofy.in"><strong>Neubofy</strong></a> •
  <a href="https://booking.neubofy.in"><strong>Book a 1:1 with Me</strong></a>
</p>

</div>

---

## 👋 Hey, I'm Pawan Washudev — Why I Built Veto

Veto is a **completely free, open-source (GPLv3)** Android recovery and anti-theft app developed by me (**Pawan Washudev**) at **[Neubofy](https://neubofy.in)**.

Most tracking apps either drain your battery polling GPS all day, upload your private captures to someone else's servers, or stop working the second mobile data or GPS is turned off.

Veto started as a heavy modification of **[fmd-android](https://gitlab.com/fmd-foss/fmd-android)** on GitLab by the `fmd-foss` team. A huge amount of the original groundwork belongs to those developers, and I want to credit them openly right here. I forked and rebuilt it because the original setup felt too heavy and difficult for everyday users. I kept Veto **100% dormant until triggered**, stripped away the friction, and built the real-world features I actually needed on my own phone.

> [!TIP]
> **Zero Background Drain:** Veto does **not** run continuous tracking workers in the background—it stays completely asleep until you send a command or a theft trigger fires.

---

## 🚀 What Makes Veto Different

### 1. 🌐 Friend's-Phone-Safe Multi-Account Web Dashboard
When you lose your phone, you're rarely sitting at your own laptop—you borrow a friend's phone. Google Find Hub forces you to sign into your main Google account in their browser, fight 2FA, and worry about leaving your account exposed.

I designed Veto's dashboard for that exact situation:
- **Sign in once, log out of Google:** Authorize your Veto session on a friend's browser, then sign your Google account completely out of the browser. Veto saves its own isolated session locally.
- **Multi-account switching:** Keep separate device accounts saved in one browser (since each device uses its own account) and switch between them in a tap.
- **PIN asked on every refresh:** Your PIN stays strictly in memory and is never saved to disk. Even if your friend opens the tab later, they **cannot** send commands (commands must be AES-GCM encrypted with your PIN) and **cannot** read your telemetry history (all responses are encrypted).

### 2. 📱 Not With a Friend? Control Your Phone from *Anyone's* Phone (SMS or DM)
What if you lose your phone when no friend is around—and you don't even have a laptop or web dashboard open?
- **Ask anyone nearby to send an SMS:** Just text `veto <PIN> <command>` to your phone number from any stranger's phone. Every single feature available on the web dashboard works right over SMS—no internet required.
- **Forgot your own phone number? Just DM yourself:** Even if you can't remember your mobile number in a panic, you still know your **Telegram username**, **WhatsApp** (with usernames rolling out), **Signal**, **Matrix**, or any messaging app you use. Just send a DM with your command + PIN from any phone—once Veto verifies your PIN, it executes the command and replies straight back from your lost phone.
- **Simple, human-friendly commands:** Every command is short and easy to remember (`veto <PIN> locate`, `veto <PIN> ring`, `veto <PIN> theft`, `veto <PIN> stats`) and behaves the exact same way whether sent from the web dashboard, SMS, or a DM.

### 3. 🚨 Smart, Auto-Triggered Theft Mode (`veto theft`)
Most apps wait until you notice your phone is missing. I built Theft Mode to trigger **automatically** and handle both real thefts and false alarms intelligently:
- **Auto-triggers** on **SIM card removal** or hitting your **wrong lock-screen PIN limit** (plus manual trigger via SMS, DM, or Web).
- **Resumes after a force restart:** Designed to kick back in automatically if the phone is force-restarted.
- **Terrifies a thief, saves battery for recovery:** Separates **bad events** (motion, walking steps, pulled from pocket, unplugged from charger, screen woken, USB attached, airplane mode) from **good events** (plugged into a charger and left undisturbed).
- **Won't punish family, hotel staff, or a Good Samaritan:** If someone honest finds your phone—or a family member accidentally triggers it—keeping it undisturbed and plugged in keeps it quiet so the battery survives until you recover it. The moment a thief unplugs or moves it, the deterrent fires again.
- **Auto-cancels on your next command:** Once the phone is reachable and you send another command (like `locate` or `stats`), Theft Mode stops automatically to save battery while you take manual control.

### 4. 🔊 Unstoppable 100% Volume Siren (`veto ring`)
I recommend downloading a loud siren ringtone and setting it in Veto. When you send `veto ring`:
- Bypasses **Do Not Disturb**, **Silent**, **Vibrate**, and **0% volume**.
- Continuously enforces **100% alarm volume** so pressing Volume Down cannot silence it.
- Runs for up to **30 minutes** (`veto ring 1800`).

### 5. 👻 Ghost Media Capture Straight to *Your* Google Drive
Most apps only snap one photo and upload it to *their* server. Veto captures **photos, custom-length voice audio, and video** directly into your own Google Drive (`Veto/veto photo`, `veto audio`, `veto video`):
- **Private access:** Uses the narrow `drive.file` scope. Even having the Drive link is not enough—viewing the file requires being logged into your Google Drive account.
- **Stealth locked-screen photo:** Wakes cleanly on a locked screen like a routine notification arrival without showing a notification banner.
- **True quiet audio recording:** Choose your own duration (`5` to `300` seconds—not locked to a fixed clip length) for silent background voice capture.
- **Background video capture:** Record a 30s front or rear video with optional flash and audio.

### 6. 🛰️ Power-User GPS on Demand
Want to keep GPS turned off all day so other apps can't track you? Google Find Hub can't turn GPS back on remotely, but Veto can. Grant one ADB permission once:

```bash
adb shell pm grant com.neubofy.veto android.permission.WRITE_SECURE_SETTINGS
```

Leave GPS **off** daily—whenever you run `veto locate` or `veto gps on`, Veto flips GPS on remotely just when you need it.

### 7. 📊 Thief SIM Number & Device Stats (`veto stats`)
If a thief inserts their own SIM card, `veto stats` reads the **active SIM phone number(s)** and carrier alongside device model, Android version, battery %, IPs, and nearby Wi-Fi SSIDs.

---

## 🎯 Command Reference

Every command works identically across the **Web Dashboard**, **SMS** (`veto <PIN> <command>`, or `veto <command>` from an allowlisted contact), and **messaging-app DMs**.

| Command | What It Does |
| :--- | :--- |
| `veto locate` | Turns on GPS (with ADB grant) and sends coordinates, accuracy & battery %. |
| `veto theft [end]` | Starts or stops Theft Mode (lock, DND off, GPS on, locate, sensor watch). |
| `veto ring [secs]` | Unstoppable 100%-volume siren bypassing DND/silent (max `1800`s). |
| `veto lock [msg]` | Locks instantly via Device Admin with an optional lock-screen message. |
| `veto photo [front\|back] [flash]` | Captures a locked-screen photo and uploads it to your Google Drive. |
| `veto audio [5-300]` | Records quiet background audio (default `30`s) to your Google Drive. |
| `veto video [front\|back] [flash]` | Records a 30s background video to your Google Drive. |
| `veto stats` | Returns model, OS, battery %, carrier, **SIM phone number(s)**, IPs & Wi-Fi SSIDs. |
| `veto flash [on\|off]` | Toggles or blinks the flashlight for visual locating. |
| `veto gps [on\|off]` | Toggles GPS remotely (requires ADB `WRITE_SECURE_SETTINGS`). |
| `veto nodisturb [on\|off]` | Toggles Do Not Disturb mode. |
| `veto ringermode [normal\|vibrate\|silent]` | Switches the phone's ringer profile. |
| `veto help` | Lists all available commands. |

---

## 🚚 Four Independent Communication Transports

| Channel | Description | Implementation |
| :--- | :--- | :--- |
| 🌐 **Web Dashboard** | Real-time E2EE commands over Firebase FCM with maps & Drive links | [`NextJsServerTransport.kt`](https://github.com/neubofy/Veto/blob/main/app/src/main/java/com/neubofy/veto/transports/NextJsServerTransport.kt) |
| 📱 **Offline SMS** | Send from any phone with zero internet; allowlist or PIN auth (`veto <PIN> locate`) | [`SmsTransport.kt`](https://github.com/neubofy/Veto/blob/main/app/src/main/java/com/neubofy/veto/transports/SmsTransport.kt) |
| 💬 **Notification Auto-Reply** | DM your own Telegram, WhatsApp, Signal, or Matrix account—Veto verifies PIN & replies | [`NotificationReplyTransport.kt`](https://github.com/neubofy/Veto/blob/main/app/src/main/java/com/neubofy/veto/transports/NotificationReplyTransport.kt) |
| 🧪 **In-App Sandbox** | Test commands & permissions locally inside the app before an emergency | [`InAppTransport.kt`](https://github.com/neubofy/Veto/blob/main/app/src/main/java/com/neubofy/veto/transports/InAppTransport.kt) |

---

## 🔒 Security & Privacy

- **End-to-End Encrypted Web Channel:** All FCM commands and Firestore responses are encrypted with **AES-256-GCM** using keys derived via **PBKDF2-HMAC-SHA256** (100,000 iterations) from your PIN and Firebase UID ([`VetoCrypto.kt`](https://github.com/neubofy/Veto/blob/main/app/src/main/java/com/neubofy/veto/utils/VetoCrypto.kt) / [`clientCrypto.ts`](https://github.com/neubofy/Veto/blob/main/website/lib/clientCrypto.ts)).
- **Strict Firestore Rules:** Clients have read-only access to their own `users/{uid}` and `command_history` docs; all writes go exclusively through Firebase Admin SDK API routes with ID token verification.
- **No Ad Networks:** Zero ads. The Android app uses Firebase Crashlytics for crash diagnostics, and the hosted dashboard uses Vercel Analytics.
- **100% Self-Hostable:** Deploy your own Vercel dashboard + Firebase project anytime.

---

## 🛠️ Tech Stack & Source Layout

| Layer | Technologies | Directory |
| :--- | :--- | :--- |
| 📱 **Android App** | Kotlin, XML + ViewBinding, Material 3, CameraX, WorkManager, `EncryptedSharedPreferences`, Gson, Firebase (Auth, FCM, Firestore, Crashlytics), Google Drive REST API (`drive.file`) | [`app/`](https://github.com/neubofy/Veto/tree/main/app) |
| 🌐 **Web Dashboard** | Next.js (App Router), TypeScript, React 19, Firebase Client & Admin SDKs, Web Crypto API, Vercel | [`website/`](https://github.com/neubofy/Veto/tree/main/website) |

<details>
<summary><strong>🚀 Self-Hosting & Building from Source</strong></summary>

<br />

```bash
git clone [https://github.com/neubofy/Veto.git](https://github.com/neubofy/Veto.git)
cd Veto
```

**1. Android Setup (`app/`):**
- Open the project in Android Studio (JDK 17, Android SDK 36).
- Create a Firebase project, add Android app `com.neubofy.veto`, and place `google-services.json` inside `app/`.
- Enable **Google Sign-In** (Firebase Auth), **Cloud Firestore**, and **Firebase Cloud Messaging**.
- Build with:
```bash
./gradlew assembleDebug
```

**2. Web Dashboard Setup (`website/`):**
```bash
cd website
npm install
npm run dev
```
- Deploy `website/firestore.rules` to your Firebase project.
- Deploy `website/` to Vercel with your Firebase Client & Firebase Admin environment variables (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, etc.).

</details>

---

## 🔗 Official Websites & Social Media

**Veto** is a product of **[Neubofy](https://neubofy.in)**, developed by **Pawan Washudev**.

| Platform | Link |
| :--- | :--- |
| 🌐 **Veto Official Website** | [veto.neubofy.in](https://veto.neubofy.in) |
| 🏢 **Neubofy Main Website** | [neubofy.in](https://neubofy.in) |
| 📅 **Book a 1:1 Meeting with Me** | [booking.neubofy.in](https://booking.neubofy.in) |
| 💻 **GitHub** | [github.com/neubofy](https://github.com/neubofy) |
| 📸 **Instagram** | [@neubofy](https://instagram.com/neubofy) |
| 𝕏 **X / Twitter** | [@neubofy](https://x.com/neubofy) |
| 📘 **Facebook** | [@neubofy](https://facebook.com/neubofy) |
| ✈️ **Telegram** | [t.me/neubofy](https://t.me/neubofy) |

---

## 📧 Contact Emails

| Department | Email |
| :--- | :--- |
| **Support** | `support@neubofy.in` |
| **General Contact** | `contact@neubofy.in` |
| **Feedback** | `feedback@neubofy.in` |
| **Security & Incidents** | `incident@neubofy.in` |
| **Services** | `services@neubofy.in` |
| **Press & Media** | `press@neubofy.in` |
| **Legal** | `legal@neubofy.in` |
| **Founder / CEO** | `ceo@neubofy.in` |

---

## 🙏 Credits & License

- **License:** [GNU General Public License v3.0 (GPLv3)](https://github.com/neubofy/Veto/blob/main/LICENSE)
- **Attribution:** Built upon and heavily modified from **[fmd-android](https://gitlab.com/fmd-foss/fmd-android)** on GitLab. Full credit and appreciation to the **`fmd-foss`** team for their original open-source work.

<div align="center">

### Made by Pawan Washudev · [Neubofy](https://neubofy.in)

[https://img.shields.io/github/last-commit/neubofy/Veto?label=Last%20Updated&style=flat-square]
[https://img.shields.io/github/issues/neubofy/Veto?style=flat-square]

</div>
