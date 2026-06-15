-- ================================================
-- MedPulse Seed: Nairobi Metropolitan Area
-- Counties: Nairobi (047), Kiambu (022), Machakos (016), Kajiado (034)
-- Idempotent: safe to run multiple times.
-- ================================================

-- ------------------------------------------------
-- 1. Make facility search robust (LEFT JOIN so a
--    facility still appears even if ward/county
--    metadata is incomplete).
-- ------------------------------------------------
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
    (CASE WHEN lang = 'sw' AND f.name_sw IS NOT NULL THEN f.name_sw ELSE f.name_en END)::text,
    f.type,
    ST_Distance(
      f.location,
      ST_SetSRID(ST_Point(lon, lat), 4326)::geography
    ) as distance,
    (CASE WHEN lang = 'sw' AND w.name_sw IS NOT NULL THEN w.name_sw ELSE w.name_en END)::text,
    (CASE WHEN lang = 'sw' AND co.name_sw IS NOT NULL THEN co.name_sw ELSE co.name_en END)::text,
    f.phone,
    f.is_24_7 OR f.availability = 'open'
  FROM facilities f
  LEFT JOIN wards w ON f.ward_id = w.id
  LEFT JOIN counties co ON f.county_id = co.id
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

-- ------------------------------------------------
-- 2. Metro constituencies (areas) - referenced by code
-- ------------------------------------------------
INSERT INTO constituencies (county_id, code, name_en, name_sw, centroid)
SELECT c.id, v.code, v.name_en, v.name_sw,
       ST_SetSRID(ST_Point(v.lng, v.lat), 4326)::geography
FROM (VALUES
  ('047', 'MPC01', 'Upper Hill', 'Upper Hill', -1.3013, 36.8073),
  ('047', 'MPC02', 'Westlands', 'Westlands', -1.2649, 36.8030),
  ('047', 'MPC03', 'Nairobi Central', 'Katikati ya Nairobi', -1.2864, 36.8172),
  ('047', 'MPC04', 'Kasarani', 'Kasarani', -1.2200, 36.8969),
  ('047', 'MPC05', 'Embakasi', 'Embakasi', -1.3180, 36.8940),
  ('047', 'MPC06', 'Karen', 'Karen', -1.3190, 36.7060),
  ('022', 'MPC07', 'Thika', 'Thika', -1.0390, 37.0760),
  ('022', 'MPC08', 'Kiambu Town', 'Mji wa Kiambu', -1.1714, 36.8356),
  ('022', 'MPC09', 'Ruiru', 'Ruiru', -1.1450, 36.9580),
  ('016', 'MPC10', 'Machakos Town', 'Mji wa Machakos', -1.5177, 37.2634),
  ('016', 'MPC11', 'Athi River', 'Athi River', -1.4564, 36.9785),
  ('034', 'MPC12', 'Kitengela', 'Kitengela', -1.4700, 36.9600),
  ('034', 'MPC13', 'Ngong', 'Ngong', -1.3530, 36.6550)
) AS v(county_code, code, name_en, name_sw, lat, lng)
JOIN counties c ON c.code = v.county_code
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------
-- 3. Metro wards (one per area) - referenced by code
-- ------------------------------------------------
INSERT INTO wards (constituency_id, county_id, code, name_en, name_sw, centroid)
SELECT con.id, con.county_id, v.code, v.name_en, v.name_sw,
       ST_SetSRID(ST_Point(v.lng, v.lat), 4326)::geography
FROM (VALUES
  ('MPC01', 'MPW01', 'Upper Hill', 'Upper Hill', -1.3013, 36.8073),
  ('MPC02', 'MPW02', 'Westlands', 'Westlands', -1.2649, 36.8030),
  ('MPC03', 'MPW03', 'Nairobi Central', 'Katikati ya Nairobi', -1.2864, 36.8172),
  ('MPC04', 'MPW04', 'Kasarani', 'Kasarani', -1.2200, 36.8969),
  ('MPC05', 'MPW05', 'Embakasi', 'Embakasi', -1.3180, 36.8940),
  ('MPC06', 'MPW06', 'Karen', 'Karen', -1.3190, 36.7060),
  ('MPC07', 'MPW07', 'Thika', 'Thika', -1.0390, 37.0760),
  ('MPC08', 'MPW08', 'Kiambu Town', 'Mji wa Kiambu', -1.1714, 36.8356),
  ('MPC09', 'MPW09', 'Ruiru', 'Ruiru', -1.1450, 36.9580),
  ('MPC10', 'MPW10', 'Machakos Town', 'Mji wa Machakos', -1.5177, 37.2634),
  ('MPC11', 'MPW11', 'Athi River', 'Athi River', -1.4564, 36.9785),
  ('MPC12', 'MPW12', 'Kitengela', 'Kitengela', -1.4700, 36.9600),
  ('MPC13', 'MPW13', 'Ngong', 'Ngong', -1.3530, 36.6550)
) AS v(con_code, code, name_en, name_sw, lat, lng)
JOIN constituencies con ON con.code = v.con_code
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------
-- 4. Facilities (deterministic UUIDs -> idempotent)
-- ------------------------------------------------
INSERT INTO facilities (
  id, name_en, name_sw, type, county_id, constituency_id, ward_id, location,
  phone, is_24_7, availability, services, ownership,
  accepts_nhif, accepts_sha, cost_range, has_wheelchair_access,
  verified, rating_avg, rating_count
)
SELECT
  uuid_generate_v5(uuid_ns_dns(), v.name_en),
  v.name_en, v.name_sw, v.ftype::facility_type,
  w.county_id, w.constituency_id, w.id,
  ST_SetSRID(ST_Point(v.lng, v.lat), 4326)::geography,
  v.phone, v.is_24_7, 'open'::availability_status, v.services, v.ownership,
  v.accepts_nhif, v.accepts_sha, v.cost_range, v.wheelchair,
  true, v.rating, v.rating_count
FROM (VALUES
  -- Upper Hill (Nairobi)
  ('MPW01','Kenyatta National Hospital','Hospitali ya Kitaifa ya Kenyatta','hospital',-1.3013,36.8073,'+254 20 2726300',true,ARRAY['emergency','surgery','icu','maternity','pediatrics']::text[],'public',true,true,'low',true,4.1,2100),
  ('MPW01','The Nairobi Hospital','Hospitali ya Nairobi','hospital',-1.2958,36.8126,'+254 20 2845000',true,ARRAY['emergency','surgery','icu','maternity']::text[],'private',true,false,'high',true,4.5,1800),
  -- Westlands (Nairobi)
  ('MPW02','Aga Khan University Hospital','Hospitali ya Chuo Kikuu cha Aga Khan','hospital',-1.2625,36.8170,'+254 20 3662000',true,ARRAY['emergency','surgery','icu','maternity','pediatrics']::text[],'private',true,false,'high',true,4.6,2400),
  ('MPW02','M.P. Shah Hospital','Hospitali ya M.P. Shah','hospital',-1.2655,36.8101,'+254 20 4291000',true,ARRAY['emergency','surgery','maternity']::text[],'private',true,false,'high',true,4.4,1300),
  -- Nairobi Central
  ('MPW03','Mater Misericordiae Hospital','Hospitali ya Mater','hospital',-1.3045,36.8520,'+254 20 6531199',true,ARRAY['emergency','surgery','icu','maternity']::text[],'faith_based',true,true,'medium',true,4.3,1500),
  ('MPW03','Bliss Healthcare - Moi Avenue','Bliss Healthcare - Moi Avenue','clinic',-1.2841,36.8233,'+254 709 729000',false,ARRAY['outpatient','laboratory','dental']::text[],'private',true,false,'medium',true,4.0,640),
  -- Kasarani (Nairobi)
  ('MPW04','Neema Hospital Kasarani','Hospitali ya Neema Kasarani','hospital',-1.2236,36.8968,'+254 720 000204',true,ARRAY['emergency','maternity','outpatient']::text[],'private',true,true,'low',true,4.0,420),
  ('MPW04','Goodlife Pharmacy Kasarani','Duka la Dawa Goodlife Kasarani','pharmacy',-1.2200,36.8990,'+254 709 777000',false,ARRAY['pharmacy']::text[],'private',false,false,'medium',true,4.2,210),
  -- Embakasi (Nairobi)
  ('MPW05','Embakasi Sub-County Hospital','Hospitali ya Embakasi','hospital',-1.3180,36.8940,'+254 711 000205',true,ARRAY['emergency','outpatient','maternity']::text[],'public',true,true,'free',true,3.9,360),
  ('MPW05','Nairobi East Medical Clinic','Kliniki ya Nairobi East','clinic',-1.3120,36.8880,'+254 711 000206',false,ARRAY['outpatient','laboratory']::text[],'private',true,false,'low',false,3.8,180),
  -- Karen (Nairobi)
  ('MPW06','The Karen Hospital','Hospitali ya Karen','hospital',-1.3270,36.7110,'+254 20 6613000',true,ARRAY['emergency','surgery','icu','maternity']::text[],'private',true,false,'high',true,4.4,980),
  ('MPW06','Gertrude''s Children''s Hospital - Karen','Hospitali ya Watoto ya Gertrude - Karen','hospital',-1.3190,36.7060,'+254 20 2095000',true,ARRAY['emergency','pediatrics','outpatient']::text[],'faith_based',true,false,'high',true,4.5,720),
  -- Thika (Kiambu)
  ('MPW07','Thika Level 5 Hospital','Hospitali ya Thika Daraja la 5','hospital',-1.0390,37.0760,'+254 711 000207',true,ARRAY['emergency','surgery','maternity','pediatrics']::text[],'public',true,true,'free',true,4.0,1100),
  ('MPW07','Thika Nursing Home','Thika Nursing Home','hospital',-1.0333,37.0693,'+254 711 000208',true,ARRAY['emergency','surgery','maternity']::text[],'private',true,false,'medium',true,4.1,540),
  -- Kiambu Town (Kiambu)
  ('MPW08','Kiambu Level 5 Hospital','Hospitali ya Kiambu Daraja la 5','hospital',-1.1714,36.8356,'+254 711 000209',true,ARRAY['emergency','surgery','maternity']::text[],'public',true,true,'free',true,3.9,760),
  ('MPW08','Goodlife Pharmacy Kiambu','Duka la Dawa Goodlife Kiambu','pharmacy',-1.1700,36.8360,'+254 709 777010',false,ARRAY['pharmacy']::text[],'private',false,false,'medium',false,4.1,150),
  -- Ruiru (Kiambu)
  ('MPW09','Ruiru Sub-County Hospital','Hospitali ya Ruiru','hospital',-1.1450,36.9580,'+254 711 000210',true,ARRAY['emergency','outpatient','maternity']::text[],'public',true,true,'free',true,3.8,430),
  ('MPW09','Bristol Park Hospital - Ruiru','Hospitali ya Bristol Park - Ruiru','hospital',-1.1490,36.9610,'+254 711 000211',true,ARRAY['emergency','surgery','maternity']::text[],'private',true,false,'medium',true,4.2,610),
  -- Machakos Town (Machakos)
  ('MPW10','Machakos Level 5 Hospital','Hospitali ya Machakos Daraja la 5','hospital',-1.5177,37.2634,'+254 711 000212',true,ARRAY['emergency','surgery','icu','maternity']::text[],'public',true,true,'free',true,4.0,890),
  ('MPW10','Shalom Community Hospital - Machakos','Hospitali ya Shalom - Machakos','hospital',-1.5200,37.2600,'+254 711 000213',true,ARRAY['emergency','surgery','maternity']::text[],'faith_based',true,false,'medium',true,4.1,470),
  -- Athi River / Mavoko (Machakos)
  ('MPW11','Mavoko Level 4 Hospital','Hospitali ya Mavoko','hospital',-1.4564,36.9785,'+254 711 000214',true,ARRAY['emergency','outpatient','maternity']::text[],'public',true,true,'free',true,3.8,300),
  ('MPW11','Sai Hospital - Athi River','Hospitali ya Sai - Athi River','hospital',-1.4530,36.9820,'+254 711 000215',true,ARRAY['emergency','surgery','maternity']::text[],'private',true,false,'medium',true,4.0,360),
  -- Kitengela (Kajiado)
  ('MPW12','Kitengela Medical Services','Kitengela Medical Services','hospital',-1.4700,36.9600,'+254 711 000216',true,ARRAY['emergency','outpatient','laboratory']::text[],'private',true,true,'low',true,4.0,520),
  ('MPW12','AAR Healthcare Kitengela','AAR Healthcare Kitengela','clinic',-1.4720,36.9620,'+254 709 002000',false,ARRAY['outpatient','laboratory']::text[],'private',true,false,'medium',true,4.2,240),
  -- Ngong (Kajiado)
  ('MPW13','Ngong Sub-County Hospital','Hospitali ya Ngong','hospital',-1.3530,36.6550,'+254 711 000217',true,ARRAY['emergency','outpatient','maternity']::text[],'public',true,true,'free',true,3.9,280),
  ('MPW13','Goodlife Pharmacy Ngong','Duka la Dawa Goodlife Ngong','pharmacy',-1.3550,36.6560,'+254 709 777020',false,ARRAY['pharmacy']::text[],'private',false,false,'medium',false,4.1,130)
) AS v(
  ward_code, name_en, name_sw, ftype, lat, lng, phone, is_24_7, services,
  ownership, accepts_nhif, accepts_sha, cost_range, wheelchair, rating, rating_count
)
JOIN wards w ON w.code = v.ward_code
ON CONFLICT (id) DO NOTHING;

-- Verify
SELECT COUNT(*) AS metro_facilities FROM facilities WHERE ward_id IN (
  SELECT id FROM wards WHERE code LIKE 'MPW%'
);
