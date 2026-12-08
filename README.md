<div align="center">

<img src="docs/banner.svg" alt="Introdex: your people, remembered" width="100%"/>

<br/>

[![Live](https://img.shields.io/badge/live-try--introdex.vercel.app-6955e8?style=for-the-badge&logo=vercel&logoColor=white)](https://try-introdex.vercel.app)
&nbsp;
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Neon](https://img.shields.io/badge/Neon_Postgres-00e599?style=for-the-badge&logo=postgresql&logoColor=black)
![Status](https://img.shields.io/badge/status-early_development-ffb020?style=for-the-badge)

**A personal contact book for people who meet a lot of people.**
Snap a business card, keep the person, and never lose the follow-up.

[**Try it**](https://try-introdex.vercel.app) · [Features](#-features) · [How it works](#-how-it-works) · [Run it locally](#-run-it-locally)

</div>

---

## ✨ Features

| | |
|---|---|
| 📸 **Card scanner** | Point your camera at a card. Text is read **in your browser**, so the photo never goes to an OCR service. Check every field before saving. *(beta)* |
| 🖼️ **Keep the card photo** | Save the original card with the contact, add or replace it later, remove it any time. |
| 🧠 **Smart clean-up** | Fixes garbled names using the email on the card, tidies phone numbers to your country code, and warns you about duplicates. |
| 📥 **Import** | Bring contacts in from a `.vcf` or `.csv` file (Google Contacts, spreadsheets, your own export). Duplicates are skipped. |
| 📤 **Export** | Your data is yours. Download everything as CSV or vCard whenever you like. |
| ⏰ **Follow-up reminders** | "Tomorrow", "1 week", "1 month", or pick a date. Due follow-ups show up at the top of your list. |
| ✈️ **Works offline** | Open your saved contacts with no signal. Installable on your phone's home screen. |
| 🪪 **Digital identity** | A public profile with a QR code. Share it, and people can save you straight into their own Introdex. You choose what is public. |
| 🔒 **Private by design** | Your contacts and notes are only visible to you. Delete all your data from your profile screen. |

## 🧭 How it works

```mermaid
flowchart LR
    A[📇 Paper card] -->|scan in browser| B[🔍 Text recognition]
    B --> C[✏️ You review the fields]
    C --> D[(📚 Your contact book)]
    E[📄 vCard / CSV file] -->|import| D
    D --> F[⏰ Follow-up reminders]
    D --> G[📤 Export CSV / vCard]
    D --> H[✈️ Offline copy on your device]
```

## 🛠️ Built with

- **Next.js** (App Router) and **TypeScript**
- **Neon Postgres** with **Drizzle ORM**
- **Neon Auth** (Better Auth) for sign-in
- **Tesseract.js** for in-browser text recognition
- **Vercel** for hosting

## 🧱 Principles

- 🧑‍🤝‍🧑 Contacts can exist without owning an account.
- 🔐 A user's private contact book and notes are never public.
- 🎛️ Public profile fields are controlled by the profile owner.
- ✅ Contact details, verified channels and verified professional identity are different things.
- 📦 Data portability is a first-class feature.

## 🚀 Run it locally

```bash
# 1. Set up your environment
cp .env.example .env.local        # then fill it in

# 2. Create the tables: run the SQL files in drizzle/ in number order

# 3. Install and start
npm ci
npm run dev
```

Checks before you push:

```bash
npm run typecheck   # types
npm test            # unit tests
npm run lint        # lint
```

## 🔏 Privacy

Introdex is operated by Omniverse Solutions. Read the [privacy page](https://try-introdex.vercel.app/privacy) for what is stored and how to ask for removal.

<div align="center">

<sub>Built in Nigeria 🇳🇬 by Omniverse Solutions</sub>

</div>
