# MedPulse Database Setup

## Prerequisites

- PostgreSQL 15+
- PostGIS extension
- Node.js 18+

## Setup Instructions

### 1. Install PostgreSQL with PostGIS

**macOS (Homebrew):**
```bash
brew install postgresql@15 postgis
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql-15 postgresql-15-postgis-3
sudo systemctl start postgresql
```

**Windows:**
Download and install PostgreSQL 15+ with PostGIS from:
https://www.postgresql.org/download/windows/
https://postgis.net/windows_downloads/

### 2. Create Database

```bash
# Create database
createdb medpulse

# Or using psql
psql postgres
CREATE DATABASE medpulse;
\q
```

### 3. Run Initial Schema

```bash
# From medpulse root directory
psql medpulse < data/migrations/001_initial_schema.sql
```

### 4. Configure Environment Variables

Create `.env` file in project root:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/medpulse

# Redis (for caching)
REDIS_URL=redis://localhost:6379

# API Keys
ANTHROPIC_API_KEY=your_anthropic_api_key_here
MAPBOX_TOKEN=your_mapbox_token_here

# Application
NODE_ENV=development
PORT=3001

# Language
DEFAULT_LANGUAGE=sw
```

### 5. Verify Installation

```bash
psql medpulse
\dx  # List extensions (should show postgis)
\dt  # List tables
SELECT find_nearest_ward(-1.286389, 36.817223);  # Test function (Nairobi coordinates)
```

## Database Schema Overview

### Administrative Divisions
- **counties** - 47 counties in Kenya
- **constituencies** - 290 constituencies
- **wards** - 1,450 wards
- All with GPS centroids for geospatial queries

### Healthcare Facilities
- **facilities** - Hospitals, clinics, pharmacies, etc.
- **facility_reviews** - User ratings and reviews
- Supports:
  - Geospatial search (nearest facilities)
  - Service filtering
  - Availability status
  - Accessibility features
  - Insurance acceptance (SHA, NHIF)

### AI Chatbot
- **chat_sessions** - User conversations
- **chat_messages** - Message history
- Urgency levels: critical, urgent, important, routine

### Referral Network
- **referrals** - Facility-to-facility referrals
- Specialization mapping
- Wait time estimates

### Emergency
- **emergency_hotlines** - Pre-populated with Kenya hotlines
  - 999 (Kenya Emergency)
  - 112 (International)
  - 1192 (Ambulance)
  - 1190, 1193 (Police)

## Useful SQL Functions

### 1. Find Nearest Ward
```sql
SELECT * FROM find_nearest_ward(-1.286389, 36.817223);
-- Returns: ward, constituency, county info with distance
```

### 2. Search Facilities
```sql
SELECT * FROM search_facilities(
  -1.286389,  -- latitude
  36.817223,  -- longitude
  5000,       -- max distance in meters
  ARRAY['hospital', 'clinic']::facility_type[],  -- facility types
  ARRAY['emergency']::TEXT[],  -- required services
  true,       -- open now
  'sw'        -- language (sw or en)
);
```

### 3. Get Facilities Near Location
```sql
SELECT
  id,
  name_en,
  ST_Distance(
    location,
    ST_SetSRID(ST_Point(36.817223, -1.286389), 4326)::geography
  ) / 1000 as distance_km
FROM facilities
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_Point(36.817223, -1.286389), 4326)::geography,
  10000  -- 10km radius
)
ORDER BY distance_km
LIMIT 10;
```

## Indexes

All tables have optimized indexes for:
- Geospatial queries (GIST indexes on geography columns)
- Foreign key relationships
- Common filter fields (type, availability, services)
- Full-text search on facility names

## Next Steps

1. ✅ Schema created
2. ⏳ Import Kenya administrative divisions data
3. ⏳ Seed sample facilities
4. ⏳ Set up database connection in Node.js
5. ⏳ Create API endpoints

## Troubleshooting

### PostGIS Not Found
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

### Permission Denied
```bash
# Grant user permissions
sudo -u postgres psql
GRANT ALL PRIVILEGES ON DATABASE medpulse TO your_username;
```

### Connection Issues
Check `pg_hba.conf` for authentication settings:
```bash
# Find config location
psql -U postgres -c 'SHOW hba_file'

# Edit to allow local connections
local   all   all   trust
host    all   all   127.0.0.1/32   trust
```

## Backup & Restore

### Backup
```bash
pg_dump medpulse > medpulse_backup.sql
```

### Restore
```bash
psql medpulse < medpulse_backup.sql
```

## Production Considerations

- Use connection pooling (pg-pool)
- Enable SSL for database connections
- Set up read replicas for heavy read operations
- Regular backups (automated daily)
- Monitor query performance with `pg_stat_statements`
- Use prepared statements to prevent SQL injection
