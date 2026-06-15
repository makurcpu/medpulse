# 💓 MedPulse - Kenya Emergency Healthcare Access Platform

**Tagline (Swahili)**: "Afya Yako, Msaada Wako" (Your Health, Your Help)  
**Tagline (English)**: "Healthcare Access at Your Fingertips"

> **Standalone repo:** MedPulse is separate from [SocialMindAI](https://github.com/makurcpu/socialmindai). Deploy to Vercel project `medpulse` with its own Supabase database. See [REPOSITORIES.md](./REPOSITORIES.md).

## 🎯 Overview

MedPulse is a comprehensive Swahili-first emergency healthcare platform for Kenya, providing:

- 🏥 Healthcare facility directory with location-based search
- 🚨 Emergency hotlines (999, 112, 1192, 1190)
- 🤖 AI-powered triage chatbot (bilingual: Swahili/English)
- 📍 Kenya administrative divisions (County → Constituency → Ward)
- 🚑 Ambulance tracking and referral system
- 📱 Web and mobile applications

## 🏗️ Architecture

This is a Turborepo monorepo containing:

```
.
├── apps/
│   ├── web/                 # Next.js web application
│   ├── mobile/              # React Native (Expo) mobile app
│   └── admin/               # Admin dashboard (planned)
├── packages/
│   ├── shared/              # Shared TypeScript types and utilities
│   ├── ui/                  # Shared React components
│   ├── i18n/                # Bilingual translations (Swahili/English)
│   └── api-client/          # API client library
├── services/
│   ├── api/                 # Backend API (Express/Fastify)
│   ├── ai-triage/           # AI chatbot service
│   └── realtime/            # WebSocket server
└── data/
    ├── kenya-admin-divisions/  # County/Constituency/Ward data
    ├── facilities/             # Healthcare facility data
    └── migrations/             # Database migrations
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+ with PostGIS extension
- Redis (for caching)

### Installation

```bash
# Clone repository
git clone https://github.com/makurcpu/medpulse.git
cd medpulse

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run development servers
npm run dev
```

## 🛠️ Development Scripts

```bash
npm run dev      # Start all apps in development mode
npm run build    # Build all apps for production
npm run lint     # Lint all packages
npm run test     # Run tests
npm run clean    # Clean build artifacts
```

## 🌍 Tech Stack

### Frontend
- **Web**: Next.js 14+, Tailwind CSS, Mapbox, next-intl
- **Mobile**: React Native, Expo, React Navigation, WatermelonDB

### Backend
- **API**: Node.js, Express/Fastify, PostgreSQL + PostGIS
- **AI**: Anthropic Claude 4
- **Real-time**: Socket.io
- **Cache**: Redis

### Infrastructure
- **Hosting**: Vercel (web), EAS (mobile), Railway (backend)
- **Database**: Supabase (PostgreSQL + PostGIS)
- **Storage**: Supabase Storage or AWS S3

## 📊 Database

The platform uses PostgreSQL with PostGIS for geospatial queries:

- **Administrative Divisions**: 47 Counties, 290 Constituencies, 1,450 Wards
- **Healthcare Facilities**: Hospitals, clinics, pharmacies with GPS coordinates
- **AI Chat Sessions**: Symptom assessment and triage history
- **Referral Network**: Facility-to-facility referral mappings

## 🌐 Bilingual Support

MedPulse is **Swahili-first** with full English support:

- Default language: Kiswahili (sw)
- Secondary language: English (en)
- Medical terms dictionary with accurate translations
- Language toggle in all interfaces

## 📱 Features

### Web Application
- Healthcare facility search and filtering
- Interactive maps with geospatial queries
- AI triage chatbot
- Emergency hotlines (always visible)
- Referral system

### Mobile Application
- All web features
- One-tap emergency calling
- GPS location sharing
- Offline mode (essential data cached)
- Push notifications
- Dark mode

## 🔐 Security & Privacy

- HIPAA-equivalent compliance for health data
- Encrypted chat messages
- Anonymous usage option
- Clear AI disclaimers
- Rate limiting on emergency calls
- Facility verification process

## 📄 License

MIT License

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📞 Support

For questions or support, please contact: support@medpulse.co.ke

---

**Built with ❤️ for Kenya 🇰🇪**
