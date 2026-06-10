# Kenya Administrative Divisions Data - Seeding Guide

## Overview

This guide covers importing Kenya's administrative structure into MedPulse database:
- **47 Counties** (Kaunti)
- **290 Constituencies** (Jimbo)  
- **1,450 Wards** (Wadi)
- **GPS Coordinates** for geospatial queries

## Quick Seed (Included Sample Data)

### Option 1: Using SQL File Directly

```bash
cd medpulse
psql medpulse < data/kenya-admin-divisions/seed_kenya_data.sql
```

### Option 2: Using Node.js Seed Script

```bash
cd services/api
npm install
npm run db:seed
```

Output:
```
🇰🇪 Starting Kenya administrative divisions data seeding...
✅ Database connected
📥 Executing seed file...
✅ Seeding completed successfully!

📊 Data Summary:
   Counties: 47
   Constituencies: 23 (sample)
   Wards: 10 (sample)
   Emergency Hotlines: 5

🔍 Sample Data:
   Top 5 Counties:
   - 001: Mombasa
   - 002: Kwale
   - 003: Kilifi
   - 004: Tana River
   - 005: Lamu

✨ Database is ready for MedPulse!
```

## Complete Data Integration

The included seed file contains **sample data**:
- ✅ All 47 counties (complete)
- ⚠️ 23 constituencies (sample - full list: 290)
- ⚠️ 10 wards (sample - full list: 1,450)

### Import Full Dataset

#### Option 1: Kenya Administrative Divisions Package (NPM)

```bash
npm install kenya-administrative-divisions
```

```typescript
import { counties, constituencies, wards } from 'kenya-administrative-divisions';

// Insert counties
for (const county of counties) {
  await pool.query(
    `INSERT INTO counties (code, name_en, name_sw, centroid) 
     VALUES ($1, $2, $3, ST_SetSRID(ST_Point($4, $5), 4326)::geography)`,
    [county.code, county.name, county.nameSwahili, county.longitude, county.latitude]
  );
}

// Insert constituencies
for (const constituency of constituencies) {
  await pool.query(
    `INSERT INTO constituencies (county_id, code, name_en, name_sw, centroid) 
     VALUES (
       (SELECT id FROM counties WHERE code = $1),
       $2, $3, $4, 
       ST_SetSRID(ST_Point($5, $6), 4326)::geography
     )`,
    [constituency.countyCode, constituency.code, constituency.name, 
     constituency.nameSwahili, constituency.longitude, constituency.latitude]
  );
}

// Insert wards (similar pattern)
```

#### Option 2: Kenya Open Data Portal

Download official data from:
- https://kenya.opendataforafrica.org
- https://www.iebc.or.ke/ (Electoral boundaries)
- http://kmhfl.health.go.ke/ (Health facilities with ward data)

Convert CSV to SQL:
```bash
# Example for CSV with columns: code, name_en, name_sw, latitude, longitude
cat wards.csv | awk -F',' 'NR>1 {
  printf "INSERT INTO wards (constituency_id, county_id, code, name_en, name_sw, centroid) VALUES (%d, %d, '\''%s'\'', '\''%s'\'', '\''%s'\'', ST_SetSRID(ST_Point(%s, %s), 4326)::geography);\n", 
  $1, $2, $3, $4, $5, $6, $7
}' > wards_seed.sql
```

#### Option 3: GitHub Repository

Clone comprehensive dataset:
```bash
git clone https://github.com/michaelnjuguna/kenya-administrative-divisions.git
cd kenya-administrative-divisions

# The repo provides JSON/CSV files with:
# - All 47 counties
# - All 290 constituencies  
# - All 1,450 wards
# - GPS coordinates
```

## Verify Seeded Data

```sql
-- Count records
SELECT 'Counties' AS entity, COUNT(*) AS count FROM counties
UNION ALL
SELECT 'Constituencies', COUNT(*) FROM constituencies
UNION ALL
SELECT 'Wards', COUNT(*) FROM wards;

-- Check geospatial data
SELECT name_en, ST_AsText(centroid::geometry) AS location
FROM counties
WHERE code = '047';  -- Nairobi

-- Test geospatial query (find nearest ward to Nairobi CBD)
SELECT * FROM find_nearest_ward(-1.286389, 36.817223);

-- List all counties
SELECT code, name_en, name_sw FROM counties ORDER BY code;
```

## GPS Coordinates Notes

### Included Coordinates
- County centroids: Major city/town centers
- Based on regional administrative centers
- Accurate for proximity search (±5km)

### For Production
Use official IEBC (Independent Electoral and Boundaries Commission) data:
- Precise ward boundaries (polygons, not just centroids)
- Official census population data
- Legal constituency boundaries

### Coordinate Format
- **SRID 4326**: WGS 84 (GPS standard)
- **Format**: POINT(longitude latitude)
- **Example**: Nairobi CBD = `POINT(36.8219 -1.2921)`

## Testing Geospatial Queries

```sql
-- Find facilities within 5km of a location
SELECT
  name_en,
  ST_Distance(
    location,
    ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography
  ) / 1000 AS distance_km
FROM facilities
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography,
  5000  -- 5km radius
)
ORDER BY distance_km;

-- Find which ward a GPS coordinate belongs to
SELECT
  w.name_en AS ward,
  c.name_en AS constituency,
  co.name_en AS county
FROM wards w
JOIN constituencies c ON w.constituency_id = c.id
JOIN counties co ON w.county_id = co.id
ORDER BY w.centroid <-> ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography
LIMIT 1;
```

## Emergency Hotlines

Pre-seeded with Kenya emergency numbers:

| Number | Service | Swahili |
|--------|---------|---------|
| 999 | Kenya Emergency | Dharura ya Kenya |
| 112 | International Emergency | Dharura ya Kimataifa |
| 1192 | Ambulance (NHF) | Gari la Wagonjwa |
| 1190 | Police Emergency | Dharura ya Polisi |
| 1193 | Police Alternative | Polisi (Njia Mbadala) |

## Data Sources

### Official Sources
1. **IEBC** (Electoral boundaries) - https://www.iebc.or.ke/
2. **Kenya National Bureau of Statistics** - https://www.knbs.or.ke/
3. **Kenya Master Health Facility List** - http://kmhfl.health.go.ke/

### Community Sources
1. **Kenya Administrative Divisions NPM** - https://www.npmjs.com/package/kenya-administrative-divisions
2. **GitHub Repository** - https://github.com/michaelnjuguna/kenya-administrative-divisions
3. **Kenya Open Data** - https://kenya.opendataforafrica.org/

## Next Steps

1. ✅ Seed Kenya administrative data
2. ⏳ Add sample healthcare facilities
3. ⏳ Integrate real facility data from KMHFL
4. ⏳ Set up API endpoints for location services
5. ⏳ Build frontend location selector

## Updating Data

Administrative divisions occasionally change (new wards, boundary adjustments):

```sql
-- Backup before updating
pg_dump medpulse > backup_before_update.sql

-- Update a county's coordinates
UPDATE counties 
SET centroid = ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography
WHERE code = '047';

-- Add a new ward
INSERT INTO wards (constituency_id, county_id, code, name_en, name_sw, centroid, population)
VALUES (
  (SELECT id FROM constituencies WHERE code = '047'),
  (SELECT id FROM counties WHERE code = '047'),
  '047999',
  'New Ward',
  'Wadi Mpya',
  ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography,
  50000
);
```

---

**Status**: Sample data provided for immediate development. Integrate full dataset for production.
