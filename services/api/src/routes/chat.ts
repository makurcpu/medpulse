import { Router, Request, Response } from 'express';
import { query, queryOne } from '../db/connection.js';
import { cache } from '../db/redis.js';

const router = Router();

/**
 * POST /api/chat/sessions
 * Create a new chat session
 */
router.post('/sessions', async (req: Request, res: Response) => {
  try {
    const { userId, language = 'sw' } = req.body;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    const result = await query(
      `INSERT INTO chat_sessions (user_id, language, created_at) 
       VALUES ($1, $2, NOW()) 
       RETURNING *`,
      [userId || null, language]
    );

    const session = result[0];

    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create chat session' },
    });
  }
});

/**
 * POST /api/chat/messages
 * Send a message to the chatbot
 */
router.post('/messages', async (req: Request, res: Response) => {
  try {
    const { sessionId, message, userLocation } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        success: false,
        error: { message: 'Session ID and message are required', code: 'INVALID_INPUT' },
      });
    }

    // Get session
    const session = await queryOne(
      'SELECT * FROM chat_sessions WHERE id = $1',
      [sessionId]
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: { message: 'Session not found', code: 'NOT_FOUND' },
      });
    }

    const language = session.language || 'sw';

    // Save user message
    await query(
      `INSERT INTO chat_messages (session_id, role, content_en, content_sw, timestamp) 
       VALUES ($1, 'user', $2, $2, NOW())`,
      [sessionId, message]
    );

    // Get chat history
    const history = await query(
      `SELECT role, 
        CASE WHEN $2 = 'sw' THEN content_sw ELSE content_en END as content 
       FROM chat_messages 
       WHERE session_id = $1 
       ORDER BY timestamp ASC 
       LIMIT 20`,
      [sessionId, language]
    );

    // Process with AI (would integrate with ai-triage service)
    // For now, return a placeholder response
    const aiResponse = language === 'sw'
      ? 'Asante kwa ujumbe wako. Je, una dalili gani leo?'
      : 'Thank you for your message. What symptoms are you experiencing today?';

    // Save assistant message
    const messageResult = await query(
      `INSERT INTO chat_messages (session_id, role, content_en, content_sw, timestamp) 
       VALUES ($1, 'assistant', $2, $2, NOW()) 
       RETURNING *`,
      [sessionId, aiResponse]
    );

    res.json({
      success: true,
      data: {
        message: messageResult[0],
        shouldEscalate: false,
      },
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to send message' },
    });
  }
});

/**
 * GET /api/chat/sessions/:sessionId/messages
 * Get chat history for a session
 */
router.get('/sessions/:sessionId/messages', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const language = (req.headers['accept-language'] || 'sw') as 'sw' | 'en';

    const messages = await query(
      `SELECT 
        id,
        session_id,
        role,
        CASE WHEN $2 = 'sw' THEN content_sw ELSE content_en END as content,
        timestamp
       FROM chat_messages 
       WHERE session_id = $1 
       ORDER BY timestamp ASC`,
      [sessionId, language]
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to get messages' },
    });
  }
});

/**
 * POST /api/chat/sessions/:sessionId/escalate
 * Escalate chat to human agent
 */
router.post('/sessions/:sessionId/escalate', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    await query(
      `UPDATE chat_sessions 
       SET escalated_to_human = true 
       WHERE id = $1`,
      [sessionId]
    );

    // Clear any cached session data
    await cache.del(`chat:session:${sessionId}`);

    res.json({ success: true });
  } catch (error) {
    console.error('Escalate session error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to escalate session' },
    });
  }
});

export default router;
