import { Router } from 'express';
import { query, queryOne } from '../db/connection.js';

const router = Router();

/**
 * GET /api/referrals/facility/:facilityId
 * Get referral options from a facility
 */
router.get('/facility/:facilityId', async (req, res) => {
  try {
    const { facilityId } = req.params;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    const referrals = await query(
      `SELECT 
        r.*,
        f.name_${language === 'sw' ? 'sw' : 'en'} as to_facility_name,
        f.type as to_facility_type,
        f.phone as to_facility_phone,
        ST_Distance(
          (SELECT location FROM facilities WHERE id = r.from_facility_id),
          f.location
        ) / 1000 as distance_km
       FROM referrals r
       JOIN facilities f ON r.to_facility_id = f.id
       WHERE r.from_facility_id = $1 AND r.active = true
       ORDER BY distance_km ASC`,
      [facilityId]
    );

    res.json({ success: true, data: referrals });
  } catch (error) {
    console.error('Get referrals error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get referrals' },
    });
  }
});

/**
 * POST /api/referrals
 * Create a new referral
 */
router.post('/', async (req, res) => {
  try {
    const { fromFacilityId, toFacilityId, specialization, notes } = req.body;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    if (!fromFacilityId || !toFacilityId) {
      return res.status(400).json({
        success: false,
        error: { message: 'From and to facility IDs are required', code: 'INVALID_INPUT' },
      });
    }

    const result = await query(
      `INSERT INTO referrals (from_facility_id, to_facility_id, specialization, notes_en, notes_sw, created_at)
       VALUES ($1, $2, $3, $4, $4, NOW())
       RETURNING *`,
      [fromFacilityId, toFacilityId, specialization, notes]
    );

    res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Create referral error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create referral' },
    });
  }
});

export default router;
