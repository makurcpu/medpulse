import type { Facility, FacilitySearchParams, FacilitySearchResult } from '@medpulse/shared';
import { query } from '../db/connection.js';

/**
 * Search facilities with geospatial queries and filters
 */
export async function searchFacilities(
  params: FacilitySearchParams & { language?: 'sw' | 'en' }
): Promise<FacilitySearchResult[]> {
  const {
    wardId,
    latitude,
    longitude,
    maxDistance = 10000, // 10km default
    type,
    services,
    openNow,
    accessibility,
    affordability,
    language = 'sw',
  } = params;

  // Build dynamic SQL query
  let sql = `
    SELECT 
      f.*,
      ${language === 'sw' && 'f.name_sw IS NOT NULL' ? 'f.name_sw' : 'f.name_en'} as display_name,
      c.name_${language} as county_name,
      w.name_${language} as ward_name,
      co.name_${language} as constituency_name
  `;

  // Add distance calculation if coordinates provided
  if (latitude !== undefined && longitude !== undefined) {
    sql += `,
      ST_Distance(
        f.location,
        ST_SetSRID(ST_Point($1, $2), 4326)::geography
      ) as distance
    `;
  }

  sql += `
    FROM facilities f
    JOIN wards w ON f.ward_id = w.id
    JOIN constituencies co ON f.constituency_id = co.id
    JOIN counties c ON f.county_id = c.id
    WHERE f.verified = true
  `;

  const queryParams: any[] = [];
  let paramIndex = 1;

  // Add longitude and latitude as first parameters if provided
  if (latitude !== undefined && longitude !== undefined) {
    queryParams.push(longitude, latitude);
    paramIndex = 3;
  }

  // Ward filter
  if (wardId) {
    sql += ` AND f.ward_id = $${paramIndex}`;
    queryParams.push(wardId);
    paramIndex++;
  }

  // Distance filter (only if coordinates provided)
  if (latitude !== undefined && longitude !== undefined && maxDistance) {
    sql += ` AND ST_DWithin(
      f.location,
      ST_SetSRID(ST_Point($1, $2), 4326)::geography,
      $${paramIndex}
    )`;
    queryParams.push(maxDistance);
    paramIndex++;
  }

  // Facility type filter
  if (type) {
    sql += ` AND f.type = $${paramIndex}`;
    queryParams.push(type);
    paramIndex++;
  }

  // Services filter (array overlap)
  if (services && services.length > 0) {
    sql += ` AND f.services && $${paramIndex}`;
    queryParams.push(services);
    paramIndex++;
  }

  // Open now filter
  if (openNow) {
    const now = new Date();
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const currentTime = now.toTimeString().slice(0, 5);

    sql += ` AND (
      f.is_24_7 = true 
      OR (
        f.open_hours->>'${dayOfWeek}' IS NOT NULL 
        AND (f.open_hours->'${dayOfWeek}'->>'open')::time <= '${currentTime}'::time
        AND (f.open_hours->'${dayOfWeek}'->>'close')::time >= '${currentTime}'::time
      )
    )`;
  }

  // Accessibility filters
  if (accessibility) {
    if (accessibility.wheelchair) {
      sql += ` AND f.has_wheelchair_access = true`;
    }
    if (accessibility.parking) {
      sql += ` AND f.has_parking = true`;
    }
    if (accessibility.elevator) {
      sql += ` AND f.has_elevator = true`;
    }
  }

  // Affordability filters
  if (affordability) {
    if (affordability.acceptsSHA) {
      sql += ` AND f.accepts_sha = true`;
    }
    if (affordability.acceptsNHIF) {
      sql += ` AND f.accepts_nhif = true`;
    }
    if (affordability.maxCostRange) {
      sql += ` AND f.cost_range <= $${paramIndex}`;
      queryParams.push(affordability.maxCostRange);
      paramIndex++;
    }
  }

  // Order by distance if coordinates provided, otherwise by rating
  if (latitude !== undefined && longitude !== undefined) {
    sql += ` ORDER BY distance ASC`;
  } else {
    sql += ` ORDER BY f.rating_avg DESC, f.rating_count DESC`;
  }

  // Limit results
  sql += ` LIMIT 50`;

  const results = await query<FacilitySearchResult>(sql, queryParams);
  return results;
}

/**
 * Get facility by ID
 */
export async function getFacilityById(
  id: string,
  language: 'sw' | 'en' = 'sw'
): Promise<Facility | null> {
  const sql = `
    SELECT 
      f.*,
      c.name_${language} as county_name,
      w.name_${language} as ward_name,
      co.name_${language} as constituency_name
    FROM facilities f
    JOIN wards w ON f.ward_id = w.id
    JOIN constituencies co ON f.constituency_id = co.id
    JOIN counties c ON f.county_id = c.id
    WHERE f.id = $1
  `;

  const results = await query<Facility>(sql, [id]);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get nearby facilities (simplified helper)
 */
export async function getNearbyFacilities(
  latitude: number,
  longitude: number,
  maxDistanceMeters: number = 5000,
  language: 'sw' | 'en' = 'sw'
): Promise<FacilitySearchResult[]> {
  return searchFacilities({
    latitude,
    longitude,
    maxDistance: maxDistanceMeters,
    language,
  });
}

/**
 * Update facility availability status
 */
export async function updateFacilityAvailability(
  facilityId: string,
  availability: 'open' | 'closed' | 'full' | 'emergency_only',
  availableBeds?: number
): Promise<boolean> {
  let sql = `UPDATE facilities SET availability = $1, updated_at = NOW()`;
  const params: any[] = [availability];
  let paramIndex = 2;

  if (availableBeds !== undefined) {
    sql += `, available_beds = $${paramIndex}`;
    params.push(availableBeds);
    paramIndex++;
  }

  sql += ` WHERE id = $${paramIndex}`;
  params.push(facilityId);

  await query(sql, params);
  return true;
}
