-- ================================================
-- Fix: search_facilities return-type mismatch
-- The RETURNS TABLE declares TEXT columns, but name_en/name_sw,
-- ward/county names are VARCHAR. Once real rows are returned this
-- raises "structure of query does not match function result type".
-- Cast the affected columns to text. (LEFT JOINs retained so
-- facilities with NULL ward/county still appear.)
-- ================================================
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

-- Smoke test (Nairobi CBD, 20km): should return rows, no error.
SELECT facility_name, county_name, ROUND(distance_meters)::int AS m
FROM search_facilities(-1.2864, 36.8172, 20000, NULL, NULL, false, 'en')
LIMIT 5;
