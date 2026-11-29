<div align="center">

<img src="./assets/logo.png" alt="BEU Syllabus App logo" width="120">

# BEU Syllabus App

**Bihar Engineering University B.Tech syllabus in one place.**
Branch-wise · Semester-wise · Session-wise · Installable PWA

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_App-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://mdzafar864.github.io/BEU-Syllabus-App/)
[![Deploy](https://img.shields.io/badge/Deploy-GitHub_Pages-222?style=for-the-badge&logo=github&logoColor=white)](./.github/workflows/deploy.yml)
[![PWA](https://img.shields.io/badge/PWA-Installable-16a34a?style=for-the-badge&logo=pwa&logoColor=white)](#-features)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](#-license)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000?style=flat-square&logo=vercel&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-0C2451?style=flat-square&logo=razorpay&logoColor=white)

[Live App](https://mdzafar864.github.io/BEU-Syllabus-App/) ·
[Features](#-features) ·
[Architecture](#-architecture) ·
[Quick Start](#-quick-start) ·
[API Docs](./server/README.md) ·
[Contributing](#-contributing)

</div>

---

## Table of Contents

- [About](#-about)
- [Features](#-features)
- [Coverage](#-coverage)
- [Screenshots](#-screenshots)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Configuration](#-configuration)
- [Deployment](#-deployment)
- [Analytics & Privacy](#-analytics--privacy)
- [Donations (Razorpay)](#-donations-razorpay)
- [Versions & Archive](#-versions--archive)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Developer](#-developer)
- [License](#-license)

---

## 📖 About

**BEU Syllabus App** is a Progressive Web App for students of **Bihar Engineering University (BEU)**. Pick a branch, a semester and a session, then preview or download the official syllabus PDF. No login, no sign-up, and it works on any device.

The frontend is a **static site on GitHub Pages**. A small **Node.js API on Vercel** handles anonymous usage stats and optional donations, with **MongoDB Atlas** as the database.

---

## ✨ Features

| Syllabus | App experience | Platform |
| --- | --- | --- |
| 📚 Branch-wise syllabus | 🌐 Installable PWA | 📊 Live stats bar (Total, Active, Downloads) |
| 🎓 Semester and session navigation | ⚡ Fast loads via service worker | 🔒 Anonymous tracking, no personal data |
| 📄 In-app PDF preview | 🔄 Update prompt on every new deploy | 💙 Razorpay donations (UPI, cards, netbanking) |
| 📥 One-click download | 📱 Responsive on mobile and desktop | 🛟 UPI fallback if online payment is down |

---

## 🎓 Coverage

|  |  |
| --- | --- |
| **Semesters** | 1st to 8th |
| **Sessions** | 2018-2023 · 2024-2028 · 2026-2030 (1st semester) |
| **Branches** | 35+ across the groups below |

| Group | Branches |
| --- | --- |
| **Computer & IT** | CSE · AI · AIML · Cyber Security · Data Science · IoT · IoT & Cyber Security (Blockchain) · Networks · IT · Mathematics & Computing · 3-D Animation & Graphics |
| **Electrical & Electronics** | EE · EEE · ECE · ACT · VLSI · EIE |
| **Mechanical & Civil** | ME · MSME · Robotics & Automation · Mechatronics · Aeronautical · Biomedical & Robotics · Mining · CE · CE with Computer Applications |
| **Chemical & Allied** | Chemical · Petrochemical · Leather Technology · Plastic & Polymer · Waste Management · Fire Technology & Safety · Food Processing · Food Technology & Management |

> Which branches appear for a given semester and session depends on the data in [`js/data.js`](./js/data.js).

---

## 📸 Screenshots

<table align="center">
  <tr>
    <td align="center"><b>🏠 Home</b><br><br><img src="./assets/screenshots/home.png" alt="Home" width="240"></td>
    <td align="center"><b>📂 Branch</b><br><br><img src="./assets/screenshots/branch.png" alt="Branch" width="240"></td>
    <td align="center"><b>🎓 Semester</b><br><br><img src="./assets/screenshots/semester.png" alt="Semester" width="240"></td>
  </tr>
  <tr>
    <td align="center"><b>📅 Session</b><br><br><img src="./assets/screenshots/session.png" alt="Session" width="240"></td>
    <td align="center"><b>📄 PDF Viewer</b><br><br><img src="./assets/screenshots/pdf-viewer.png" alt="PDF Viewer" width="240"></td>
    <td align="center"><b>👨‍💻 Developer</b><br><br><img src="./assets/screenshots/developer-info.png" alt="Developer info" width="240"></td>
  </tr>
</table>

---

## 🏗 Architecture

```mermaid
flowchart TB
    subgraph Client["GitHub Pages · static PWA"]
        UI["index.html · app.js · data.js"]
        SW["service-worker.js"]
        TR["tracker.js · stats.js · user-id.js"]
        DN["donate.js"]
    end

    subgraph API["server/ · Node API on Vercel (bom1)"]
        AN["Analytics routes<br/>track · stats · users · health"]
        PY["Payment routes<br/>create-order · verify-payment · razorpay-webhook"]
    end

    DB[("MongoDB Atlas<br/>events · visitors · users<br/>counters · donations")]
    RZP["Razorpay"]

    UI --> SW
    TR -->|"POST /api/track · /api/users<br/>GET /api/stats"| AN
    DN -->|"POST /api/create-order<br/>POST /api/verify-payment"| PY
    AN --> DB
    PY --> DB
    PY <--> RZP
    RZP -.->|"signed webhook"| PY
```

### How it works

1. **Static frontend.** Hosted on GitHub Pages. Syllabus links live in `js/data.js` as `syllabus[semester][session][branch] = pdfLink`.
2. **Service worker.** Caches the app shell for fast, offline-friendly loads. `scripts/build-sw.js` stamps a fresh build id on every deploy. The syllabus data (`data.js`) and the app version (`version.json`) are refreshed by **separate, independent modules**, so a syllabus update never needs a full app update.
3. **Anonymous identity.** `user-id.js` creates a random `userId` in `localStorage` and registers it once with `POST /api/users`. If the user is offline, it retries on the next load.
4. **Tracking and stats.** `tracker.js` batches clicks and actions to `POST /api/track` (plus Google Analytics 4). `stats.js` polls `GET /api/stats` for the stats bar. A static site cannot talk to Atlas directly (the password would be public), so the API sits in between.
5. **Public stats file.** `scripts/update-user-stats.js` writes totals into `user-stats.json` on every deploy (see [Public stats file](#public-stats-file)).
6. **Donations.** `donate.js` only suggests an amount. The API creates the Razorpay order, verifies the signature and records the result. **Secrets never reach the browser.**

---

## 📂 Project Structure

```text
BEU-Syllabus-App
├── index.html                 # App shell (PWA entry + Content Security Policy)
├── manifest.json              # PWA manifest
├── service-worker.js          # Offline cache, data + version update modules
├── version.json               # App version + build id
├── user-stats.json            # Public totals (placeholder; real values at deploy)
├── robots.txt · sitemap.xml   # SEO
│
├── css/
│   ├── style.css              # Main styles
│   └── stats.css              # Stats bar styles
│
├── js/
│   ├── app.js                 # Core logic and navigation
│   ├── data.js                # Syllabus data (semester → session → branch → PDF)
│   ├── config.js              # API URL and timers
│   ├── analytics.js           # Google Analytics 4
│   ├── tracker.js             # Click / action tracking → API + GA4
│   ├── user-id.js             # Anonymous userId → POST /api/users
│   ├── stats.js               # Stats bar (Total, Active, Downloads)
│   └── donate.js              # Razorpay donations
│
├── assets/                    # Logo, icons, favicons, screenshots
│
├── server/                    # Node API (only dependency: mongodb)
│   ├── api/                   # Vercel functions, one file per route
│   │   ├── track.js · stats.js · users.js · health.js
│   │   └── create-order.js · verify-payment.js · razorpay-webhook.js
│   ├── src/                   # app, config, db, seed, validate, instance,
│   │                          # payments, payments-instance, razorpay-lite
│   ├── scripts/seed.js        # Manual DB seed
│   ├── server.js              # Local / Node host entry
│   ├── vercel.json            # Region (bom1) + Fluid compute
│   ├── .env.example           # Environment template
│   └── README.md              # Full API documentation
│
├── scripts/
│   ├── build-sw.js            # Stamps build id + version
│   └── update-user-stats.js   # MongoDB totals → user-stats.json
│
├── .github/workflows/deploy.yml   # Stats refresh + build + deploy (hourly too)
│
└── archive/                   # Old versions (see Versions & Archive)
    ├── .nojekyll
    └── v1.0/                  # Serverless build, frontend only
```

---

## 🚀 Quick Start

**Requirements:** Node.js 20.6 or newer (only for the API and scripts).

### 1. Run the frontend

```bash
git clone https://github.com/mdzafar864/BEU-Syllabus-App.git
cd BEU-Syllabus-App
npx serve .
```

Serving over HTTP is recommended because the service worker does not run from `file://`.

### 2. Run the API locally (optional)

```bash
cd server
cp .env.example .env      # add MongoDB Atlas (and Razorpay TEST keys if needed)
npm install
npm run dev               # http://localhost:3000
```

Check `http://localhost:3000/api/health`. For local testing set `apiBase: "http://localhost:3000"` in `js/config.js` and add that origin to `connect-src` in `index.html`.

### 3. Serverless version (no backend)

```bash
cd archive/v1.0 && npx serve .
```

---

## ⚙️ Configuration

### Frontend: `js/config.js`

| Key | Default | Purpose |
| --- | --- | --- |
| `apiBase` | Vercel API URL | API origin. Empty means tracking is off and the stats bar shows `—`. |
| `heartbeatMs` | `20000` | How often an open page tells the server it is still active. |
| `statsRefreshMs` | `10000` | How often the stats bar refreshes. |
| `mirrorUiEventsToGA` | `true` | Also send clicks and dropdown changes to GA4. |

> If you change `apiBase`, add the same origin to `connect-src` in the Content Security Policy in `index.html`. Razorpay hosts are already allowed.

### Backend: environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | required | Atlas connection string |
| `MONGODB_DB` | `beu_syllabus` | Database name |
| `ALLOWED_ORIGINS` | `https://mdzafar864.github.io` | Comma-separated CORS allow-list. Other sites get `403`. |
| `ACTIVE_WINDOW_MINUTES` | `1` (production: `3`) | Safety-net window for "active" users. Keep it at least 3× the heartbeat. |
| `EVENT_TTL_DAYS` | `180` | Auto-delete raw events (`0` keeps them forever). Totals are unaffected. |
| `AUTO_SEED` | `true` (production: `false`) | Create missing collections and indexes on start-up. |
| `RATE_LIMIT_PER_MIN` | `300` | Per-IP limit. Generous because colleges share IPs. |
| `TRUST_PROXY` | `true` | Use the real client IP behind Vercel / Render / nginx. |
| `RAZORPAY_KEY_ID` · `RAZORPAY_KEY_SECRET` · `RAZORPAY_WEBHOOK_SECRET` | none | Donations. See [Donations](#-donations-razorpay). |
| `DONATION_MIN_INR` · `DONATION_MAX_INR` · `DONATION_RATE_LIMIT_PER_MIN` | `1` · `50000` · `20` | Donation limits and abuse protection. |

Full reference and production tuning notes: [`server/README.md`](./server/README.md).

---

## 🔄 Deployment

### Frontend (GitHub Pages)

A push to `main`, a manual run, or the **hourly schedule** (`17 * * * *`) runs [`deploy.yml`](./.github/workflows/deploy.yml):

1. Check out the repo and set up Node 22.
2. Install server dependencies and run `scripts/update-user-stats.js` to refresh `user-stats.json` (needs the `MONGODB_URI` secret; without it, or if the DB is down, the committed file ships unchanged).
3. Run `scripts/build-sw.js` to stamp a fresh build id into `service-worker.js` and `version.json`. Nothing is committed back.
4. Remove `scripts`, `.github`, `.git` and `server/node_modules` from the published output.
5. Upload and deploy to GitHub Pages.

Bump the version when releasing:

```bash
node scripts/build-sw.js --bump     # e.g. 1.0.2 → 1.0.3
```

### Backend (Vercel)

1. **Atlas:** create a free cluster and a database user. Under *Network Access* allow `0.0.0.0/0` (Vercel IPs change), so use a strong password.
2. **Vercel:** import the repo, set **Root Directory** to `server`, add the variables above.
3. **Region:** `vercel.json` pins functions to `bom1` (Mumbai). It **must match your Atlas region**; change it if your cluster is elsewhere.
4. **Seed:** with `AUTO_SEED=false`, run `npm run seed` once against a new or empty database.
5. **Verify:** open `https://YOUR-API/api/health`, then put the URL in `js/config.js` and `index.html` (CSP).

Any Node host (Render, Railway, Fly, a VPS) also works: `npm install`, then `npm start`.

---

## 📊 Analytics & Privacy

The stats bar under the **Install / App Mode Active** button shows **Total Users**, **Active Users** and **Downloads**.

### API routes

| Route | Purpose |
| --- | --- |
| `POST /api/users` | Registers an anonymous `userId`. Returns `201` for a new user and `200` if it exists, so retries are harmless. |
| `POST /api/track` | Batched click / action events plus the heartbeat. |
| `GET /api/stats` | `{ totalUsers, activeUsers, totalDownloads }`, cached briefly on the server. |
| `GET /api/health` | Liveness check. Does not touch the database. |

### Collections

| Collection | Holds |
| --- | --- |
| `events` | One row per click / change / action. Auto-deleted after `EVENT_TTL_DAYS`. |
| `visitors` | One row per anonymous browser: first / last seen, language, screen. Powers Total and Active users. |
| `users` | One row per registered `userId` with creation time and a truncated user agent. |
| `counters` | Running Downloads total, kept after old events expire. |
| `donations` | One row per Razorpay order. Not deleted automatically. |

### Definitions

- **Total users:** distinct anonymous browser ids in `visitors`.
- **Active users:** visitors whose page is open in the foreground. A heartbeat every 20 s keeps them counted, and closing or backgrounding the page removes them immediately. `ACTIVE_WINDOW_MINUTES` only covers crashed tabs or lost connections.
- **Downloads:** presses of the Download button in the PDF viewer.

> 🔒 **Privacy:** no names, emails or IP addresses are stored. The id is a random value in `localStorage`; clearing site data creates a new one.

### Public stats file

`user-stats.json` is a small public file generated at deploy time from MongoDB:

```json
{ "totalUsers": 1234, "totalDownloads": 5678, "updatedAt": "2026-11-29T12:17:00.000Z" }
```

<details>
<summary><b>Setup and local run</b></summary>

- Only totals are written: no visitor ids, no events, no personal data. The file in the repo is a placeholder of zeros.
- Add the repo secret **`MONGODB_URI`** (a read-only DB user is safest) and optionally the variable `MONGODB_DB`.
- In Atlas *Network Access*, allow GitHub runners (`0.0.0.0/0` with a strong password).
- Run *Actions → Build and deploy → Run workflow*, then open `https://YOUR-SITE/user-stats.json`.

```bash
cd server && npm install && cd ..
node --env-file=server/.env scripts/update-user-stats.js          # keeps old file if DB is unreachable
node --env-file=server/.env scripts/update-user-stats.js --strict # exit code 1 on failure
```

</details>

---

## 💙 Donations (Razorpay)

The **Donate** button opens Razorpay Checkout (UPI, cards, netbanking, wallets). If the API or Razorpay script is unreachable, it falls back to the original UPI flow.

```text
Donate click → POST /api/create-order → Razorpay Checkout
             → POST /api/verify-payment → "Thank you"
                (Razorpay webhook confirms in the background)
```

| Route | Called by | What it does |
| --- | --- | --- |
| `POST /api/create-order` | Browser | Validates the amount (whole ₹, within limits), converts to paise **on the server**, creates the order, stores it as `created`. |
| `GET /api/create-order?warm=1` | Browser | Pre-warms the function and DB connection when a donor shows interest. Touches no payment data. |
| `POST /api/verify-payment` | Browser | Checks the HMAC signature, matches the payment's amount, currency and status with Razorpay, then marks it `paid`. Safe to call twice. |
| `POST /api/razorpay-webhook` | Razorpay | Verified against the **raw** body. Settles donors who paid but closed the tab. Handles `payment.captured`, `order.paid`, `payment.failed`. |

The API talks to Razorpay through a tiny built-in client ([`razorpay-lite.js`](./server/src/razorpay-lite.js)) using Node's `fetch`. The official `razorpay` package is **not** a dependency, which keeps serverless cold starts short.

<details>
<summary><b>Setup checklist</b></summary>

1. Set `RAZORPAY_KEY_ID` (`rzp_test_...` first), `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` (`openssl rand -hex 32`) in Vercel or `server/.env`.
2. Razorpay Dashboard → *Settings → Webhooks*: URL `https://YOUR-API/api/razorpay-webhook`, the same secret, events `payment.captured`, `order.paid`, `payment.failed` (optionally `payment.authorized`).
3. Test with test keys and confirm the `donations` document becomes `paid`. Watch the browser console for CSP messages on the first payment.
4. To go live: complete Razorpay activation, switch to `rzp_live_` keys, redeploy, make one small real payment.

</details>

<details>
<summary><b><code>donations</code> document fields</b></summary>

| Field | Meaning |
| --- | --- |
| `_id` | Razorpay order id |
| `status` | `created` → `authorized` or `paid` |
| `amount`, `amountPaise`, `currency` | Rupees (what you read in the DB), paise (Razorpay's unit, used to verify), and `INR` |
| `paymentId`, `method` | Set once verified (`paymentId` is unique) |
| `donorName` | Optional, sanitized |
| `createdAt`, `verifiedAt` | Timestamps |

</details>

### 🔐 Security rules

- The **key secret and webhook secret live only in server environment variables.** Never put them in `js/`, `index.html`, this README or git. Rotate immediately if leaked.
- The browser is never trusted for the amount or for "payment success". Only the server's signature check plus a Razorpay payment lookup marks a donation paid.
- Signatures are compared in constant time, routes are rate limited, CORS is limited to `ALLOWED_ORIGINS`, and responses are `Cache-Control: no-store`.

---

## 🗄 Versions & Archive

| Version | Type | Location | Notes |
| --- | --- | --- | --- |
| **Current** | Static frontend + analytics & payments API | [`/`](./) and [`/server`](./server) | Stats bar, tracking, donations, MongoDB Atlas |
| **v1.0 (archive)** | ⚡ Serverless, frontend only | [`/archive/v1.0`](./archive/v1.0) | No backend, no database, no stats bar. Needs only GitHub Pages. |

The [`archive/`](./archive) folder stores old versions for reference. It is not part of the active app.

- Do not edit `archive/` unless you are fixing a bug in that old version.
- Keep [`archive/.nojekyll`](./archive/.nojekyll). It stops GitHub Pages from running Jekyll on the folder, which prevents build errors from paths like `.github`.
- Add new old versions in their own folder, for example `archive/v1.1`.

---

## 🚧 Roadmap

- [ ] 🔍 Search syllabus
- [ ] ❤️ Favorite subjects
- [ ] 🌙 Dark mode
- [ ] 📢 Notifications
- [ ] 📚 Notes section
- [ ] 📝 Previous year questions
- [ ] 🤖 Telegram bot integration
- [ ] 📱 Android app

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a branch: `git checkout -b feature/short-name`
3. Commit your changes: `git commit -m "Add short description"`
4. Push: `git push origin feature/short-name`
5. Open a Pull Request

To add or fix a syllabus link, edit `js/data.js` and keep the `syllabus[semester][session][branch]` structure.

---

## 👨‍💻 Developer

<div align="center">

<img src="./assets/Developer.png" alt="Md Zafar" width="130">

**Md Zafar**
Full Stack Developer · B.Tech Student · Bihar Engineering University

[🌐 Portfolio](https://mdzafar864.github.io/Portfolio/) ·
[🐙 GitHub](https://github.com/mdzafar864) ·
[🚀 Live App](https://mdzafar864.github.io/BEU-Syllabus-App/)

</div>

---

## 📜 License

Licensed under the **MIT License**.

**Acknowledgements:** Bihar Engineering University · GitHub · the open-source community · every BEU student.

---

<div align="center">

⭐ If this project helps you, please star the repo and share it with friends.

[Star Repository](https://github.com/mdzafar864/BEU-Syllabus-App) ·
[Live Demo](https://mdzafar864.github.io/BEU-Syllabus-App/)

© 2026 MZ Tech Solutions. All Rights Reserved.

</div>
