import { Router, Request, Response } from 'express';
import {
  searchFacilities,
  getFacilityById,
  getNearbyFacilities,
  updateFacilityAvailability,
} from '../controllers/facilities.js';
import { cache } from '../db/redis.js';

const router = Router();

/**
 * POST /api/facilities/search
 * Search facilities with filters
 */
router.post('/search', async (req: Request, res: Response) => {
  try {
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';
    const params = {
      ...req.body,
      language,
    };

    // Cache key based on search params
    const cacheKey = `facilities:search:${JSON.stringify(params)}`;
    
    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const results = await searchFacilities(params);

    // Cache for 5 minutes
    await cache.set(cacheKey, results, 300);

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Facility search error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to search facilities' },
    });
  }
});

/**
 * GET /api/facilities/:id
 * Get facility details by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    const cacheKey = `facility:${id}:${language}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const facility = await getFacilityById(id, language);

    if (!facility) {
      return res.status(404).json({
        success: false,
        error: { message: 'Facility not found', code: 'NOT_FOUND' },
      });
    }

    // Cache for 10 minutes
    await cache.set(cacheKey, facility, 600);

    res.json({ success: true, data: facility });
  } catch (error) {
    console.error('Get facility error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get facility' },
    });
  }
});

/**
 * POST /api/facilities/nearby
 * Get facilities near coordinates (simplified endpoint)
 */
router.post('/nearby', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, maxDistance = 5000 } = req.body;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: { message: 'Latitude and longitude are required', code: 'INVALID_INPUT' },
      });
    }

    const cacheKey = `facilities:nearby:${latitude}:${longitude}:${maxDistance}:${language}`;
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const results = await getNearbyFacilities(latitude, longitude, maxDistance, language);

    // Cache for 5 minutes
    await cache.set(cacheKey, results, 300);

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Nearby facilities error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get nearby facilities' },
    });
  }
});

/**
 * PATCH /api/facilities/:id/availability
 * Update facility availability status
 * (Protected endpoint - would require authentication in production)
 */
router.patch('/:id/availability', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { availability, availableBeds } = req.body;

    if (!availability) {
      return res.status(400).json({
        success: false,
        error: { message: 'Availability status is required', code: 'INVALID_INPUT' },
      });
    }

    await updateFacilityAvailability(id, availability, availableBeds);

    // Clear cache for this facility
    await cache.clearPattern(`facility:${id}:*`);
    await cache.clearPattern('facilities:*');

    res.json({ success: true });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to update availability' },
    });
  }
});

export default router;
