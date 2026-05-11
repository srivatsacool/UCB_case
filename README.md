# UCB ReWear AI — Circular Fashion Platform

<p align="center">
  <img src="assets/hero.png" alt="UCB ReWear AI Hero Banner" width="100%" />
</p>

## Overview

**UCB ReWear AI** is an emotion-aware, **circular fashion web application** designed to combat fast fashion waste. It uses **Generative AI (Gemini)** to analyze user-uploaded garments, conceptualize sustainable redesigns based on mood, and provides an **interactive 3D studio** for real-time outfit customization — all within a Progressive Web App.

---

## Key Features

- **AI Garment Analysis** — Upload clothing images for fabric, condition, and style assessment
- **Mood-based Redesign** — Select your emotional state for tailored upcycling concepts
- **3D Interactive Studio** — Real-time WebGL garment customizer with color/texture controls
- **Sustainability Dashboard** — Track ecological impact (CO₂ and water saved)
- **PWA** — Installable, offline-capable, cross-platform experience
- **Zero-waste UI** — Anti-Gravity interface design philosophy

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React 18 / Vite | Frontend framework |
| Three.js / React Three Fiber | 3D WebGL rendering |
| Google Gemini API | Multimodal AI analysis |
| Tailwind CSS v4 | Styling framework |
| Framer Motion | UI animations |
| Workbox / PWA | Offline capability |
| React Router v6 | Client-side routing |

---

## Architecture

```text
User Input (Image + Mood)
        ↓
Gemini Vision → Garment Analysis (JSON)
        ↓
Concept Generation → 3 Redesign Options
        ↓
Three.js 3D Studio → Real-time Customization
        ↓
Sustainability Metrics Dashboard
```

---

## Installation & Setup

```bash
git clone https://github.com/srivatsacool/UCB_case.git
cd UCB_case
npm install --legacy-peer-deps
# Add VITE_GEMINI_API_KEY to .env.local
npm run dev
```

---

## Author

**Srivatsa Gorti**

---
