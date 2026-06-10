import type { County, Constituency, Ward, UserLocation } from '@medpulse/shared';
import { query, queryOne } from '../db/connection.js';

/**
 * Get all counties
 */
export async function getCounties(language: 'sw' | 'en' = 'sw'): Promise<County[]> {
  const sql = `
    SELECT 
      id,
      code,
      name_en,
      name_sw,
      ST_AsText(centroid::geometry) as centroid_text,
      created_at
    FROM counties
    ORDER BY code
  `;

  const results = await query(sql);
  
  return results.map((row: any) => ({
    ...row,
    centroid: row.centroid_text ? parsePoint(row.centroid_text) : null,
  }));
}

/**
 * Get constituencies by county
 */
export async function getConstituenciesByCounty(
  countyId: number,
  language: 'sw' | 'en' = 'sw'
): Promise<Constituency[]> {
  const sql = `
    SELECT 
      id,
      county_id,
      code,
      name_en,
      name_sw,
      ST_AsText(centroid::geometry) as centroid_text,
      created_at
    FROM constituencies
    WHERE county_id = $1
    ORDER BY name_${language}
  `;

  const results = await query(sql, [countyId]);

  return results.map((row: any) => ({
    ...row,
    centroid: row.centroid_text ? parsePoint(row.centroid_text) : null,
  }));
}

/**
 * Get wards by constituency
 */
export async function getWardsByConstituency(
  constituencyId: number,
  language: 'sw' | 'en' = 'sw'
): Promise<Ward[]> {
  const sql = `
    SELECT 
      id,
      constituency_id,
      county_id,
      code,
      name_en,
      name_sw,
      ST_AsText(centroid::geometry) as centroid_text,
      population,
      created_at
    FROM wards
    WHERE constituency_id = $1
    ORDER BY name_${language}
  `;

  const results = await query(sql, [constituencyId]);

  return results.map((row: any) => ({
    ...row,
    centroid: row.centroid_text ? parsePoint(row.centroid_text) : null,
  }));
}

/**
 * Reverse geocode: Find nearest ward/constituency/county from GPS coordinates
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
  language: 'sw' | 'en' = 'sw'
): Promise<UserLocation | null> {
  const sql = `
    WITH nearest_ward AS (
      SELECT
        w.id as ward_id,
        w.name_en as ward_name_en,
        w.name_sw as ward_name_sw,
        w.code as ward_code,
        ST_AsText(w.centroid::geometry) as ward_centroid,
        w.constituency_id,
        w.county_id,
        ST_Distance(
          w.centroid,
          ST_SetSRID(ST_Point($1, $2), 4326)::geography
        ) as distance
      FROM wards w
      ORDER BY w.centroid <-> ST_SetSRID(ST_Point($1, $2), 4326)::geography
      LIMIT 1
    )
    SELECT 
      nw.*,
      c.name_en as constituency_name_en,
      c.name_sw as constituency_name_sw,
      c.code as constituency_code,
      ST_AsText(c.centroid::geometry) as constituency_centroid,
      co.name_en as county_name_en,
      co.name_sw as county_name_sw,
      co.code as county_code,
      ST_AsText(co.centroid::geometry) as county_centroid
    FROM nearest_ward nw
    JOIN constituencies c ON nw.constituency_id = c.id
    JOIN counties co ON nw.county_id = co.id
  `;

  const result = await queryOne<any>(sql, [longitude, latitude]);

  if (!result) return null;

  return {
    county: {
      id: result.county_id,
      code: result.county_code,
      name_en: result.county_name_en,
      name_sw: result.county_name_sw,
      centroid: parsePoint(result.county_centroid),
      created_at: result.created_at,
    },
    constituency: {
      id: result.constituency_id,
      county_id: result.county_id,
      code: result.constituency_code,
      name_en: result.constituency_name_en,
      name_sw: result.constituency_name_sw,
      centroid: parsePoint(result.constituency_centroid),
      created_at: result.created_at,
    },
    ward: {
      id: result.ward_id,
      constituency_id: result.constituency_id,
      county_id: result.county_id,
      code: result.ward_code,
      name_en: result.ward_name_en,
      name_sw: result.ward_name_sw,
      centroid: parsePoint(result.ward_centroid),
      population: result.population,
      created_at: result.created_at,
    },
    coordinates: {
      latitude,
      longitude,
    },
  };
}

/**
 * Helper: Parse PostGIS POINT text to coordinates object
 */
function parsePoint(pointText: string): { latitude: number; longitude: number } | null {
  // Format: "POINT(longitude latitude)"
  const match = pointText.match(/POINT\(([^ ]+) ([^ ]+)\)/);
  if (!match) return null;

  return {
    longitude: parseFloat(match[1]),
    latitude: parseFloat(match[2]),
  };
}
