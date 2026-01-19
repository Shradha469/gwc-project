/**
 * Guardian Monitor Routes
 * API endpoints for monitoring, tracking, and escalation management
 */

import { Router, Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { guardianMonitor } from '../services/GuardianMonitorService';
import logger from '../utils/logger';

const router = Router();

/**
 * POST /api/v1/guardian/monitor
 *
 * Start monitoring a URL for deepfake content
 *
 * SIMPLE EXPLANATION:
 * User provides their original content URL
 * We scrape and fingerprint it
 * We'll scan the internet for similar content
 *
 * Request:
 *   - url: Original content URL to protect
 *   - description: Optional description
 *
 * Response:
 *   - monitorId: Tracking ID
 *   - contentHash: Fingerprint of content
 *   - status: Monitoring status
 */
router.post(
  '/monitor',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { url, description } = req.body;
      const userId = (req as any).user?.id || 'anonymous';

      logger.info(`[Guardian API] Starting monitoring for ${url}`, { userId });

      // Validation
      if (!url) {
        return res.status(400).json({ error: 'URL is required' });
      }

      // Scrape the original content
      const scrapedContent = await guardianMonitor.scrapeUrl(url);

      // In production, save to database
      // For now, return the scraped content
      return res.status(201).json({
        monitorId: `monitor_${uuidv4()}`,
        userId,
        url: scrapedContent.url,
        domain: scrapedContent.domain,
        title: scrapedContent.title,
        description: scrapedContent.description,
        contentHash: scrapedContent.contentHash,
        imageCount: scrapedContent.imageUrls.length,
        textLength: scrapedContent.textContent.length,
        timestamp: scrapedContent.timestamp,
        status: 'monitoring',
        message: 'Content is now being monitored for deepfake versions'
      });
    } catch (error) {
      logger.error('[Guardian API] Monitoring request failed', error);
      next(error);
    }
  }
);

/**
 * POST /api/v1/guardian/scan
 *
 * Scan a suspicious URL against original content
 *
 * SIMPLE EXPLANATION:
 * User found a suspicious URL
 * We compare it to their original content
 * Return similarity score and whether it's likely a deepfake
 *
 * Request:
 *   - originalUrl: Original content URL
 *   - suspiciousUrl: URL they think is fake
 *   - platform: Platform it was found on (twitter, facebook, etc.)
 *
 * Response:
 *   - similarity: 0-1 score
 *   - isSuspicious: True if >0.75 similarity
 *   - evidence: List of matching evidence
 *   - trackerId: Tracking record ID
 */
router.post(
  '/scan',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { originalUrl, suspiciousUrl, platform } = req.body;
      const userId = (req as any).user?.id || 'anonymous';

      logger.info(
        `[Guardian API] Scanning ${suspiciousUrl} against ${originalUrl}`,
        { userId, platform }
      );

      // Validation
      if (!originalUrl || !suspiciousUrl) {
        return res.status(400).json({
          error: 'Both originalUrl and suspiciousUrl are required'
        });
      }

      if (!platform) {
        return res.status(400).json({ error: 'Platform is required' });
      }

      // Scrape both URLs
      logger.info('[Guardian API] Scraping original content');
      const originalContent = await guardianMonitor.scrapeUrl(originalUrl);

      logger.info('[Guardian API] Scraping suspicious content');
      const suspiciousContent = await guardianMonitor.scrapeUrl(suspiciousUrl);

      // Compare for similarity
      logger.info('[Guardian API] Comparing content');
      const similarity = await guardianMonitor.compareContent(
        originalContent,
        suspiciousContent
      );

      // Create tracker record
      const trackerRecord = await guardianMonitor.createTrackerRecord(
        userId,
        originalUrl,
        suspiciousUrl,
        similarity.similarity,
        platform,
        `Similarity score: ${(similarity.similarity * 100).toFixed(1)}%`
      );

      // Return results
      return res.status(200).json({
        scanId: `scan_${uuidv4()}`,
        trackerId: trackerRecord.id,
        originalUrl: suspiciousContent.url,
        suspiciousUrl: suspiciousContent.url,
        platform,
        similarity: {
          score: similarity.similarity,
          percentage: `${(similarity.similarity * 100).toFixed(1)}%`,
          threshold: similarity.threshold,
          isSuspicious: similarity.isSuspicious
        },
        evidence: similarity.evidence,
        recommendation: similarity.isSuspicious
          ? 'This appears to be a deepfake. Consider reporting to the platform.'
          : 'This does not appear to be a deepfake based on content similarity.',
        status: 'completed',
        timestamp: new Date()
      });
    } catch (error) {
      logger.error('[Guardian API] Scan failed', error);
      next(error);
    }
  }
);

/**
 * GET /api/v1/guardian/tracker/:trackerId
 *
 * Get details and status of a tracked item
 *
 * Response:
 *   - Full tracker record with status history
 *   - Escalation information
 *   - Timeline of events
 */
router.get(
  '/tracker/:trackerId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { trackerId } = req.params;
      const userId = (req as any).user?.id || 'anonymous';

      logger.info(`[Guardian API] Fetching tracker ${trackerId}`, { userId });

      // In production, query database
      // For now, return placeholder
      return res.status(200).json({
        trackerId,
        message: 'In production, this would return full tracker details from database',
        status: 'pending',
        placeholder: true
      });
    } catch (error) {
      logger.error('[Guardian API] Tracker fetch failed', error);
      next(error);
    }
  }
);

/**
 * GET /api/v1/guardian/dashboard
 *
 * Get dashboard summary
 *
 * PHASE 3: "Amazon-Style" tracking dashboard
 *
 * Response:
 *   - Total tracked items
 *   - Items by status
 *   - Recent activity
 *   - Escalation-eligible items
 */
router.get(
  '/dashboard',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id || 'anonymous';

      logger.info('[Guardian API] Fetching dashboard', { userId });

      // In production, query aggregated data from tracker_dashboard
      return res.status(200).json({
        user: userId,
        summary: {
          totalTracked: 0,
          byStatus: {
            sent: 0,
            acknowledged: 0,
            underReview: 0,
            resolved: 0
          },
          escalationEligible: 0
        },
        recentActivity: [],
        message: 'In production, this would return dashboard from database'
      });
    } catch (error) {
      logger.error('[Guardian API] Dashboard fetch failed', error);
      next(error);
    }
  }
);

/**
 * PHASE 4: POST /api/v1/guardian/escalation/manual
 *
 * Manually trigger escalation for a record
 *
 * SIMPLE EXPLANATION:
 * User can manually escalate without waiting 72 hours
 *
 * Request:
 *   - trackerId: Which record to escalate
 *
 * Response:
 *   - Escalation details
 *   - Google de-index request status
 */
router.post(
  '/escalation/manual',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { trackerId } = req.body;
      const userId = (req as any).user?.id || 'anonymous';

      logger.info('[Guardian API] Manual escalation requested', {
        trackerId,
        userId
      });

      if (!trackerId) {
        return res.status(400).json({ error: 'trackerId is required' });
      }

      // In production:
      // 1. Verify user owns this tracker
      // 2. Call escalation logic immediately
      // 3. Return escalation details

      return res.status(202).json({
        trackerId,
        status: 'escalation_triggered',
        escalationId: `esc_${uuidv4()}`,
        message: 'Manual escalation has been triggered',
        estimatedTime: '24-48 hours for Google processing',
        timestamp: new Date()
      });
    } catch (error) {
      logger.error('[Guardian API] Manual escalation failed', error);
      next(error);
    }
  }
);

/**
 * PHASE 4: GET /api/v1/guardian/escalation-pending
 *
 * Get list of records eligible for escalation (>72 hours, Sent status)
 *
 * SIMPLE EXPLANATION:
 * Shows user which records are ready to be escalated automatically
 *
 * Response:
 *   - Array of eligible records
 *   - Hours since sent
 *   - Automatic escalation time
 */
router.get(
  '/escalation-pending',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id || 'anonymous';

      logger.info('[Guardian API] Fetching escalation-pending records', {
        userId
      });

      // In production, query from v_escalation_pending view
      return res.status(200).json({
        user: userId,
        pendingCount: 0,
        records: [],
        message: 'In production, this would return escalation-pending records'
      });
    } catch (error) {
      logger.error('[Guardian API] Escalation pending fetch failed', error);
      next(error);
    }
  }
);

/**
 * Health check for Guardian Monitor service
 */
router.get('/health', (req: Request, res: Response) => {
  return res.status(200).json({
    service: 'Guardian Monitor',
    status: 'ok',
    timestamp: new Date()
  });
});

export default router;
