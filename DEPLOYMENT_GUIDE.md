# MedPulse Deployment Guide

## 📋 Overview

This guide covers deploying the MedPulse platform to production:
- **Web App**: Vercel
- **Backend API**: Railway.app or AWS
- **Database**: Supabase (PostgreSQL + PostGIS)
- **Redis**: Redis Cloud
- **Mobile**: Expo EAS + App Stores

---

## 🌐 Web App Deployment (Vercel)

### Prerequisites
- Vercel account
- GitHub repository

### Steps

1. **Connect Repository**
```bash
cd apps/web
vercel
```

2. **Configure Environment Variables** (in Vercel dashboard)
```env
NEXT_PUBLIC_API_URL=https://api.medpulse.co.ke
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
```

3. **Build Settings**
- Framework Preset: Next.js
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

4. **Deploy**
```bash
vercel --prod
```

**Custom Domain**: `www.medpulse.co.ke`, `medpulse.co.ke`

---

## 🖥️ Backend API Deployment (Railway)

### Option 1: Railway.app (Recommended)

1. **Install Railway CLI**
```bash
npm install -g @railway/cli
railway login
```

2. **Initialize Project**
```bash
cd services/api
railway init
```

3. **Add Environment Variables**
```bash
railway variables set DATABASE_URL=postgresql://...
railway variables set REDIS_URL=redis://...
railway variables set ANTHROPIC_API_KEY=sk-...
railway variables set NODE_ENV=production
```

4. **Deploy**
```bash
railway up
```

### Option 2: AWS EC2

1. **Launch EC2 Instance** (Ubuntu 22.04)
2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Deploy App**
```bash
git clone <your-repo>
cd medpulse/services/api
npm install
npm run build
pm2 start dist/index.js --name medpulse-api
```

4. **Configure Nginx**
```nginx
server {
    listen 80;
    server_name api.medpulse.co.ke;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🗄️ Database Deployment (Supabase)

### Setup

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create new project
   - Note connection string

2. **Enable PostGIS**
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

3. **Run Migrations**
```bash
psql "postgresql://..." < data/migrations/001_initial_schema.sql
psql "postgresql://..." < data/kenya-admin-divisions/seed_kenya_data.sql
```

4. **Configure Row Level Security (Optional)**
```sql
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Facilities are viewable by everyone"
  ON facilities FOR SELECT
  USING (true);
```

### Connection String Format
```
postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
```

---

## 💾 Redis Deployment (Redis Cloud)

1. **Create Redis Cloud Account**
   - Go to https://redis.com/try-free/
   - Create free database

2. **Get Connection String**
```
redis://default:[password]@redis-12345.c123.us-east-1-4.ec2.cloud.redislabs.com:12345
```

3. **Update Environment Variables**
```env
REDIS_URL=redis://...
```

---

## 📱 Mobile App Deployment (Expo EAS)

### Prerequisites
```bash
npm install -g eas-cli
eas login
```

### Configure EAS

1. **Initialize EAS**
```bash
cd apps/mobile
eas build:configure
```

2. **Configure `eas.json`**
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk",
        "gradleCommand": ":app:assembleRelease"
      },
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./service-account.json"
      },
      "ios": {}
    }
  }
}
```

### Build for Production

**Android:**
```bash
eas build --platform android --profile production
```

**iOS:**
```bash
eas build --platform ios --profile production
```

### Submit to Stores

**Google Play Store:**
```bash
eas submit --platform android
```

**Apple App Store:**
```bash
eas submit --platform ios
```

---

## ⚙️ Environment Variables (Complete List)

### Web App (.env.local)
```env
NEXT_PUBLIC_API_URL=https://api.medpulse.co.ke
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1...
NEXT_PUBLIC_REALTIME_URL=https://realtime.medpulse.co.ke
```

### Backend API (.env)
```env
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
ANTHROPIC_API_KEY=sk-ant-...
MAPBOX_TOKEN=pk.eyJ1...
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://www.medpulse.co.ke,https://medpulse.co.ke
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Real-time Server (.env)
```env
REALTIME_PORT=3002
CORS_ORIGIN=https://www.medpulse.co.ke,https://medpulse.co.ke
```

---

## 🔒 Security Checklist

- [ ] Enable HTTPS (SSL certificates via Let's Encrypt)
- [ ] Set secure CORS origins
- [ ] Use environment variables for all secrets
- [ ] Enable rate limiting
- [ ] Set up database backups (Supabase auto-backups)
- [ ] Enable Redis persistence
- [ ] Use strong passwords
- [ ] Restrict database access to API servers only
- [ ] Enable Supabase RLS policies
- [ ] Configure firewall rules (EC2 security groups)

---

## 🔍 Monitoring & Logging

### Vercel
- Built-in analytics
- Real-time logs in dashboard

### Railway
- Built-in metrics
- Log streaming: `railway logs`

### Custom Monitoring
```bash
# Install Sentry for error tracking
npm install @sentry/node @sentry/nextjs
```

---

## 🚀 CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy MedPulse

on:
  push:
    branches: [main]

jobs:
  deploy-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: cd apps/web && npm install && npm run build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}

  deploy-api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: cd services/api && npm install && npm run build
      - run: railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 🧪 Pre-Deployment Testing

```bash
# Run all tests
npm run test

# Check TypeScript compilation
npm run build

# Test API endpoints
curl https://api.medpulse.co.ke/health

# Test database connection
psql $DATABASE_URL -c "SELECT COUNT(*) FROM counties"

# Test Redis connection
redis-cli -u $REDIS_URL ping
```

---

## 📊 Post-Deployment Verification

1. **Web App**
   - [ ] Home page loads
   - [ ] Language toggle works (sw/en)
   - [ ] Location selector works
   - [ ] Emergency hotlines visible
   - [ ] Map displays correctly

2. **API**
   - [ ] Health check responds
   - [ ] All endpoints return data
   - [ ] Rate limiting works
   - [ ] Caching active

3. **Database**
   - [ ] 47 counties present
   - [ ] Facilities searchable
   - [ ] Geospatial queries work

4. **Mobile App**
   - [ ] GPS permissions work
   - [ ] Emergency calling works
   - [ ] Push notifications work
   - [ ] Offline mode works

---

## 🆘 Troubleshooting

### Database Connection Issues
```bash
# Test connection
psql $DATABASE_URL -c "SELECT version()"

# Check PostGIS
psql $DATABASE_URL -c "SELECT PostGIS_version()"
```

### Redis Connection Issues
```bash
redis-cli -u $REDIS_URL ping
# Expected: PONG
```

### API Not Responding
```bash
# Check logs
railway logs
# or
pm2 logs medpulse-api
```

---

**Deployment Checklist**: ✅  
**Ready for Production**: After completing setup above  
**Estimated Setup Time**: 2-4 hours

