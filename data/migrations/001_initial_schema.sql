-- ================================================
-- MedPulse Database Schema - Kenya Healthcare Platform
-- PostgreSQL 15+ with PostGIS extension
-- ================================================

-- Enable PostGIS extension for geospatial data
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- 1. ADMINISTRATIVE DIVISIONS
-- ================================================

-- Counties (47 in Kenya)
CREATE TABLE counties (
  id SERIAL PRIMARY KEY,
  code VARCHAR(3) UNIQUE NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  name_sw VARCHAR(100),
  centroid GEOGRAPHY(POINT, 4326),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_counties_code ON counties(code);
CREATE INDEX idx_counties_centroid ON counties USING GIST(centroid);

-- Constituencies (290 in Kenya)
CREATE TABLE constituencies (
  id SERIAL PRIMARY KEY,
  county_id INTEGER REFERENCES counties(id) ON DELETE CASCADE,
  code VARCHAR(5) UNIQUE NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  name_sw VARCHAR(150),
  centroid GEOGRAPHY(POINT, 4326),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_constituencies_county ON constituencies(county_id);
CREATE INDEX idx_constituencies_code ON constituencies(code);
CREATE INDEX idx_constituencies_centroid ON constituencies USING GIST(centroid);

-- Wards (1,450 in Kenya)
CREATE TABLE wards (
  id SERIAL PRIMARY KEY,
  constituency_id INTEGER REFERENCES constituencies(id) ON DELETE CASCADE,
  county_id INTEGER REFERENCES counties(id) ON DELETE CASCADE,
  code VARCHAR(7) UNIQUE NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  name_sw VARCHAR(150),
  centroid GEOGRAPHY(POINT, 4326),
  population INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_wards_constituency ON wards(constituency_id);
CREATE INDEX idx_wards_county ON wards(county_id);
CREATE INDEX idx_wards_code ON wards(code);
CREATE INDEX idx_wards_centroid ON wards USING GIST(centroid);

-- ================================================
-- 2. HEALTHCARE FACILITIES
-- ================================================

-- Facility types enum
CREATE TYPE facility_type AS ENUM (
  'hospital',
  'clinic',
  'pharmacy',
  'laboratory',
  'ambulance',
  'emergency_center',
  'health_post'
);

-- Availability status enum
CREATE TYPE availability_status AS ENUM (
  'open',
  'closed',
  'full',
  'emergency_only'
);

-- Healthcare facilities
CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en VARCHAR(255) NOT NULL,
  name_sw VARCHAR(255),
  type facility_type NOT NULL,
  county_id INTEGER REFERENCES counties(id),
  constituency_id INTEGER REFERENCES constituencies(id),
  ward_id INTEGER REFERENCES wards(id),
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  address_en TEXT,
  address_sw TEXT,

  -- Contact information
  phone VARCHAR(20),
  emergency_phone VARCHAR(20),
  whatsapp VARCHAR(20),
  email VARCHAR(100),

  -- Operational details
  is_24_7 BOOLEAN DEFAULT false,
  open_hours JSONB,
  availability availability_status DEFAULT 'open',
  bed_capacity INTEGER,
  available_beds INTEGER,

  -- Services (array of service names)
  services TEXT[] DEFAULT '{}',

  -- Accessibility features
  has_wheelchair_access BOOLEAN DEFAULT false,
  has_parking BOOLEAN DEFAULT false,
  has_elevator BOOLEAN DEFAULT false,
  languages TEXT[] DEFAULT '{"sw", "en"}',

  -- Affordability
  ownership VARCHAR(50),
  accepts_sha BOOLEAN DEFAULT false,
  accepts_nhif BOOLEAN DEFAULT false,
  accepts_insurance TEXT[] DEFAULT '{}',
  cost_range VARCHAR(20),

  -- Ratings
  rating_avg DECIMAL(3,2) DEFAULT 0.00 CHECK (rating_avg >= 0 AND rating_avg <= 5),
  rating_count INTEGER DEFAULT 0,

  -- Metadata
  verified BOOLEAN DEFAULT false,
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX idx_facilities_location ON facilities USING GIST(location);
CREATE INDEX idx_facilities_ward ON facilities(ward_id);
CREATE INDEX idx_facilities_constituency ON facilities(constituency_id);
CREATE INDEX idx_facilities_county ON facilities(county_id);
CREATE INDEX idx_facilities_type ON facilities(type);
CREATE INDEX idx_facilities_services ON facilities USING GIN(services);
CREATE INDEX idx_facilities_availability ON facilities(availability);
CREATE INDEX idx_facilities_verified ON facilities(verified);

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_facilities_updated_at BEFORE UPDATE ON facilities
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- 3. EMERGENCY HOTLINES
-- ================================================

CREATE TABLE emergency_hotlines (
  id SERIAL PRIMARY KEY,
  name_en VARCHAR(100) NOT NULL,
  name_sw VARCHAR(100) NOT NULL,
  number VARCHAR(20) NOT NULL,
  category VARCHAR(50),
  description_en TEXT,
  description_sw TEXT,
  available_24_7 BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0
);

-- Pre-populate emergency hotlines
INSERT INTO emergency_hotlines (name_en, name_sw, number, category, description_en, description_sw, sort_order) VALUES
('Kenya Emergency', 'Dharura ya Kenya', '999', 'emergency', 'General emergency services', 'Huduma za dharura kwa ujumla', 1),
('International Emergency', 'Dharura ya Kimataifa', '112', 'emergency', 'International emergency number', 'Nambari ya dharura ya kimataifa', 2),
('Ambulance (NHF)', 'Gari la Wagonjwa', '1192', 'ambulance', 'National Hospital Fund ambulance', 'Gari la wagonjwa la Mfuko wa Hospitali wa Taifa', 3),
('Police Emergency', 'Dharura ya Polisi', '1190', 'police', 'Police emergency line', 'Mstari wa dharura wa polisi', 4),
('Police Alternative', 'Polisi (Njia Mbadala)', '1193', 'police', 'Alternative police emergency number', 'Nambari mbadala ya dharura ya polisi', 5);

-- ================================================
-- 4. AI CHATBOT & TRIAGE
-- ================================================

-- Urgency levels enum
CREATE TYPE urgency_level AS ENUM (
  'critical',
  'urgent',
  'important',
  'routine'
);

-- Chat sessions
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  language VARCHAR(2) DEFAULT 'sw',
  symptoms TEXT[] DEFAULT '{}',
  urgency urgency_level,
  recommended_facility_ids UUID[] DEFAULT '{}',
  escalated_to_human BOOLEAN DEFAULT false,
  agent_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

CREATE INDEX idx_chat_sessions_user ON chat_sessions(user_id);
CREATE INDEX idx_chat_sessions_created ON chat_sessions(created_at);
CREATE INDEX idx_chat_sessions_escalated ON chat_sessions(escalated_to_human);

-- Chat messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  content_en TEXT,
  content_sw TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX idx_chat_messages_timestamp ON chat_messages(timestamp);

-- ================================================
-- 5. REFERRAL NETWORK
-- ================================================

CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  to_facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  specialization VARCHAR(100),
  typical_wait_time INTERVAL,
  notes_en TEXT,
  notes_sw TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_referrals_from ON referrals(from_facility_id);
CREATE INDEX idx_referrals_to ON referrals(to_facility_id);
CREATE INDEX idx_referrals_active ON referrals(active);

-- ================================================
-- 6. FACILITY REVIEWS & RATINGS
-- ================================================

CREATE TABLE facility_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  user_id UUID,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment_en TEXT,
  comment_sw TEXT,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_facility ON facility_reviews(facility_id);
CREATE INDEX idx_reviews_rating ON facility_reviews(rating);
CREATE INDEX idx_reviews_created ON facility_reviews(created_at);

-- Trigger to update facility rating averages
CREATE OR REPLACE FUNCTION update_facility_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE facilities
  SET
    rating_avg = (
      SELECT ROUND(AVG(rating)::numeric, 2)
      FROM facility_reviews
      WHERE facility_id = NEW.facility_id
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM facility_reviews
      WHERE facility_id = NEW.facility_id
    )
  WHERE id = NEW.facility_id;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_facility_rating_trigger
AFTER INSERT OR UPDATE OR DELETE ON facility_reviews
FOR EACH ROW EXECUTE FUNCTION update_facility_rating();

-- ================================================
-- 7. UTILITY FUNCTIONS
-- ================================================

-- Function to find nearest ward by GPS coordinates
CREATE OR REPLACE FUNCTION find_nearest_ward(
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION
)
RETURNS TABLE (
  ward_id INTEGER,
  ward_name_en VARCHAR(150),
  ward_name_sw VARCHAR(150),
  constituency_id INTEGER,
  constituency_name_en VARCHAR(150),
  county_id INTEGER,
  county_name_en VARCHAR(100),
  distance_meters DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    w.id,
    w.name_en,
    w.name_sw,
    c.id,
    c.name_en,
    co.id,
    co.name_en,
    ST_Distance(
      w.centroid,
      ST_SetSRID(ST_Point(lon, lat), 4326)::geography
    ) as distance
  FROM wards w
  JOIN constituencies c ON w.constituency_id = c.id
  JOIN counties co ON w.county_id = co.id
  ORDER BY w.centroid <-> ST_SetSRID(ST_Point(lon, lat), 4326)::geography
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Function to search facilities by location and filters
CREATE OR REPLACE FUNCTION search_facilities(
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  max_distance_meters INTEGER DEFAULT 10000,
  facility_types facility_type[] DEFAULT NULL,
  required_services TEXT[] DEFAULT NULL,
  open_now BOOLEAN DEFAULT false,
  lang VARCHAR(2) DEFAULT 'sw'
)
RETURNS TABLE (
  facility_id UUID,
  facility_name TEXT,
  facility_type facility_type,
  distance_meters DOUBLE PRECISION,
  ward_name TEXT,
  county_name TEXT,
  phone VARCHAR(20),
  is_open BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    f.id,
    CASE WHEN lang = 'sw' AND f.name_sw IS NOT NULL THEN f.name_sw ELSE f.name_en END,
    f.type,
    ST_Distance(
      f.location,
      ST_SetSRID(ST_Point(lon, lat), 4326)::geography
    ) as distance,
    CASE WHEN lang = 'sw' AND w.name_sw IS NOT NULL THEN w.name_sw ELSE w.name_en END,
    CASE WHEN lang = 'sw' AND co.name_sw IS NOT NULL THEN co.name_sw ELSE co.name_en END,
    f.phone,
    f.is_24_7 OR f.availability = 'open'
  FROM facilities f
  JOIN wards w ON f.ward_id = w.id
  JOIN counties co ON f.county_id = co.id
  WHERE
    ST_DWithin(
      f.location,
      ST_SetSRID(ST_Point(lon, lat), 4326)::geography,
      max_distance_meters
    )
    AND (facility_types IS NULL OR f.type = ANY(facility_types))
    AND (required_services IS NULL OR f.services && required_services)
    AND (NOT open_now OR f.is_24_7 OR f.availability = 'open')
  ORDER BY distance
  LIMIT 50;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- SCHEMA COMPLETE
-- ================================================
