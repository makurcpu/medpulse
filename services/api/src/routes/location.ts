import { Router, Request, Response } from 'express';
import {
  getCounties,
  getConstituenciesByCounty,
  getWardsByConstituency,
  reverseGeocode,
} from '../controllers/location.js';
import { cache } from '../db/redis.js';

const router = Router();

/**
 * GET /api/location/counties
 * Get all 47 counties
 */
router.get('/counties', async (req: Request, res: Response) => {
  try {
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';
    const cacheKey = `counties:${language}`;

    // Check cache
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const counties = await getCounties(language);

    // Cache for 24 hours (counties rarely change)
    await cache.set(cacheKey, counties, 86400);

    res.json({ success: true, data: counties });
  } catch (error) {
    console.error('Get counties error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get counties' },
    });
  }
});

/**
 * GET /api/location/constituencies/:countyId
 * Get constituencies for a specific county
 */
router.get('/constituencies/:countyId', async (req: Request, res: Response) => {
  try {
    const countyId = parseInt(req.params.countyId, 10);
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    if (isNaN(countyId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid county ID', code: 'INVALID_INPUT' },
      });
    }

    const cacheKey = `constituencies:${countyId}:${language}`;

    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const constituencies = await getConstituenciesByCounty(countyId, language);

    // Cache for 24 hours
    await cache.set(cacheKey, constituencies, 86400);

    res.json({ success: true, data: constituencies });
  } catch (error) {
    console.error('Get constituencies error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get constituencies' },
    });
  }
});

/**
 * GET /api/location/wards/:constituencyId
 * Get wards for a specific constituency
 */
router.get('/wards/:constituencyId', async (req: Request, res: Response) => {
  try {
    const constituencyId = parseInt(req.params.constituencyId, 10);
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    if (isNaN(constituencyId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid constituency ID', code: 'INVALID_INPUT' },
      });
    }

    const cacheKey = `wards:${constituencyId}:${language}`;

    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const wards = await getWardsByConstituency(constituencyId, language);

    // Cache for 24 hours
    await cache.set(cacheKey, wards, 86400);

    res.json({ success: true, data: wards });
  } catch (error) {
    console.error('Get wards error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get wards' },
    });
  }
});

/**
 * POST /api/location/reverse-geocode
 * Find nearest ward/constituency/county from GPS coordinates
 */
router.post('/reverse-geocode', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude } = req.body;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: { message: 'Latitude and longitude are required', code: 'INVALID_INPUT' },
      });
    }

    // Validate coordinates
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid coordinates', code: 'INVALID_INPUT' },
      });
    }

    const cacheKey = `reverse-geocode:${latitude.toFixed(4)}:${longitude.toFixed(4)}:${language}`;

    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const location = await reverseGeocode(latitude, longitude, language);

    if (!location) {
      return res.status(404).json({
        success: false,
        error: { message: 'Location not found in Kenya', code: 'NOT_FOUND' },
      });
    }

    // Cache for 1 hour (user locations can change)
    await cache.set(cacheKey, location, 3600);

    res.json({ success: true, data: location });
  } catch (error) {
    console.error('Reverse geocode error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to reverse geocode' },
    });
  }
});

export default router;
