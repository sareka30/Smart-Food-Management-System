# AI-Based Food Waste Management System 🍏🤖

An end-to-end, ultra-premium, AI-assisted Food Waste Management & Rescue System built strictly using **HTML5, CSS3, and Vanilla JavaScript**.

## 🌟 Key Features

1. **AI Simulation Engine (`ai.js`)**:
   - **AI Freshness & Shelf Life Predictor**: Predicts food freshness score (0-100%) and shelf life in hours based on thermal storage, cooking time, and packaging type.
   - **AI Smart Receiver & NGO Matcher**: Scores potential NGOs based on distance, capacity, urgency, and volunteer availability.
   - **AI Carbon & Environmental Impact Calculator**: Calculates CO₂ saved (kg), water saved (Liters), money saved ($/₹), and meals served.
   - **AI Risk & Duplicate Posting Detector**: Identifies duplicate listings and flags unsafe food near expiration.

2. **User Roles**:
   - **Admin**: User approval workflow, master analytics, system activity logs.
   - **Food Donor**: Restaurants, Hotels, Caterers, and Hostels can post surplus food with HTML5 Camera snapshots & QR tag generation.
   - **NGO**: Browse available food, broadcast emergency food requests, and claim items.
   - **Volunteer**: Route map navigation, simulated QR Code scanner verification, points leaderboard & badges.
   - **Food Receiver**: Locate nearby distribution shelters and emergency aid points.

3. **Modern UI & Aesthetics**:
   - Glassmorphism UI tokens with CSS variables for Dark/Light mode support.
   - Multi-language engine supporting **12 Indian & Global Languages** (English, Tamil, Hindi, Kannada, Telugu, Malayalam, Marathi, Gujarati, Bengali, Odia, Punjabi, Assamese).
   - Dynamic animated counters and live rescue stream feed.

4. **Hardware & Web APIs**:
   - **Maps**: Leaflet.js v1.9.4 with OpenStreetMap tiles, custom color markers, and turn-by-turn polyline route rendering.
   - **Charts**: Chart.js v4.4.1 (Line, Pie/Doughnut, Bar charts).
   - **PDF Generator**: jsPDF v2.5.1 for dynamic donation activity reports and volunteer certificates.
   - **QR Code Generator**: QRCode.js for donation tracking tags and interactive scanner modal.
   - **Web Speech API**: Voice commands ("Donate food", "Open map", "Dark mode") & speech feedback synthesis.
   - **HTML5 Camera API**: Live camera stream capture for food photo documentation.
   - **Notifications API**: Native browser push notifications & Web Audio API synthetic chime alerts.
   - **Offline PWA Support**: `sw.js` Service Worker caching and `manifest.json`.

---

## 📁 Directory Structure

```
food-waste-management-system/
├── index.html                # Hero landing page, statistics, how it works, FAQ, footer
├── login.html                # Role selector, animated form, OTP simulation, quick demo buttons
├── register.html             # Multi-role user registration form
├── dashboard.html            # Real-time operations overview, Chart.js metrics, live stream feed
├── donor.html                # Donor panel, food post form with camera snapshot & QR builder
├── ngo.html                  # NGO food search, emergency requests, claim food
├── volunteer.html            # Volunteer pickup portal, Leaflet map route, delivery scanner, leaderboard
├── admin.html                # Admin user approval workflow, system audit logs
├── profile.html              # User badges, gamification score, PDF certificate download
├── reports.html              # PDF report engine (Donation, NGO, Volunteer Certificate)
├── settings.html             # 12-language selector, theme toggle, JSON backup import/export, CSV export
├── manifest.json             # PWA Web Application Manifest
├── sw.js                     # PWA Service Worker for offline asset caching
└── assets/
    ├── css/
    │   └── styles.css        # Glassmorphism design system, dark/light theme, animations
    └── js/
        ├── storage.js        # IndexedDB + LocalStorage engine & seed dataset
        ├── auth.js           # Session manager, authentication, role guards
        ├── ai.js             # AI freshness score, smart NGO matcher, carbon impact
        ├── app.js            # Global toasts, theme switcher, SW registration
        ├── map.js            # Leaflet map manager, route plotting, distance formula
        ├── donation.js       # Camera capture, donation submit, QR builder
        ├── request.js        # NGO emergency food request & claim engine
        ├── volunteer.js      # Volunteer task manager, delivery scanner, leaderboard
        ├── charts.js         # Chart.js renderers (Line, Pie, Bar)
        ├── notifications.js  # Browser notification API & Web Audio chime
        ├── voice.js          # Web Speech API recognition & synthesis
        ├── report.js         # jsPDF generator for reports & certificates
        ├── profile.js        # Profile management & badges grid
        ├── settings.js       # Multi-language dictionary & data export
        ├── admin.js          # Admin user approval & system audit logs
        └── utils.js          # Helpers, Haversine formula, 12-language translations
```

---

## 🚀 How to Run

1. Open `index.html` directly in any modern Web Browser (Chrome, Edge, Firefox, Safari).
2. Alternatively, serve using any lightweight static server:
   ```bash
   npx serve .
   ```
3. Use the **Quick Demo Login** buttons on `login.html` to test as Admin, Donor, NGO, or Volunteer.
