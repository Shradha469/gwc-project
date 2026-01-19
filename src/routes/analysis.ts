/**
 * Analysis Routes
 * API endpoints for deepfake detection and analysis
 */

import { Router, Request, Response, NextFunction } from 'express';
import multer, { Multer } from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { analysisService } from '../services/AnalysisService';
import logger from '../utils/logger';

const router = Router();

/**
 * Configure multer for file uploads
 *
 * SIMPLE EXPLANATION:
 * We set up the rules for file uploads:
 * - Where to save files temporarily
 * - What file types are allowed
 * - Maximum file size (500MB)
 */
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const ext = path.extname(file.originalname);
    const name = `analysis_${uuidv4()}${ext}`;
    cb(null, name);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Allow only image files for now
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and GIF files are allowed'));
    }
  }
});

// ============================================================================
// MAIN ANALYSIS ENDPOINTS
// ============================================================================

/**
 * POST /api/v1/analysis/submit
 *
 * Submit a single image for deepfake analysis
 *
 * SIMPLE EXPLANATION:
 * User sends an image → We save it → Send to forensic engine → Return results
 *
 * Request:
 *   - file: Image file (multipart)
 *   - type: "image" | "video" | "audio"
 *
 * Response:
 *   - analysisId: Unique ID for tracking
 *   - confidence_score: 0-100 (higher = more likely deepfake)
 *   - is_deepfake: true/false
 *   - model_results: Scores from each model
 *   - artifact_analysis: Manipulation indicators
 */
router.post(
  '/submit',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validation
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Extract user info from JWT token (decoded by auth middleware)
      const userId = (req as any).user?.id || 'anonymous';

      // Generate analysis ID
      const analysisId = `analysis_${uuidv4()}`;

      logger.info(`New analysis submission: ${analysisId} by user ${userId}`);

      // Send to forensic engine
      const result = await analysisService.analyzeImage(
        req.file.path,
        userId,
        analysisId
      );

      // Return results
      return res.status(200).json({
        analysisId: result.analysisId,
        fileName: result.fileName,
        confidenceScore: result.confidenceScore,
        isDeepfake: result.isDeepfake,
        deepfakeType: result.deepfakeType,
        processingTimeMs: result.processingTimeMs,
        modelResults: result.modelResults,
        artifactAnalysis: result.artifactAnalysis,
        digitalSignature: result.digitalSignature,
        timestamp: result.timestamp,
        status: 'completed'
      });
    } catch (error) {
      logger.error('Analysis submission failed', error);
      next(error);
    }
  }
);

/**
 * POST /api/v1/analysis/submit-with-reference
 *
 * Compare suspicious image against authentic reference
 *
 * SIMPLE EXPLANATION:
 * User sends 2 images:
 * - Suspicious: Image they think is fake
 * - Reference: Authentic image of the same person
 *
 * We compare them and boost confidence if inconsistencies found
 *
 * Request:
 *   - suspicious_file: Image suspected to be deepfake
 *   - reference_file: Authentic reference image
 *
 * Response:
 *   - Same as /submit, but with enhanced confidence
 */
router.post(
  '/submit-with-reference',
  upload.fields([
    { name: 'suspicious_file', maxCount: 1 },
    { name: 'reference_file', maxCount: 1 }
  ]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validation
      const files = req.files as { [key: string]: Express.Multer.File[] };

      if (!files.suspicious_file || !files.reference_file) {
        return res.status(400).json({
          error: 'Both suspicious_file and reference_file are required'
        });
      }

      const userId = (req as any).user?.id || 'anonymous';
      const analysisId = `analysis_${uuidv4()}`;

      logger.info(`Reference analysis submission: ${analysisId} by user ${userId}`);

      // Send to forensic engine
      const result = await analysisService.analyzeWithReference(
        files.suspicious_file[0].path,
        files.reference_file[0].path,
        userId,
        analysisId
      );

      // Return results
      return res.status(200).json({
        analysisId: result.analysisId,
        fileName: result.fileName,
        confidenceScore: result.confidenceScore,
        isDeepfake: result.isDeepfake,
        deepfakeType: result.deepfakeType,
        processingTimeMs: result.processingTimeMs,
        modelResults: result.modelResults,
        artifactAnalysis: result.artifactAnalysis,
        digitalSignature: result.digitalSignature,
        timestamp: result.timestamp,
        analysisType: 'reference_comparison',
        status: 'completed'
      });
    } catch (error) {
      logger.error('Reference analysis submission failed', error);
      next(error);
    }
  }
);

// ============================================================================
// ONE-CLICK REPORT ENDPOINTS
// ============================================================================

/**
 * POST /api/v1/analysis/:analysisId/report/instagram
 *
 * Submit deepfake report to Instagram
 *
 * SIMPLE EXPLANATION:
 * One-click button to report to Instagram:
 * - We have the analysis results
 * - User provides content URL
 * - We send report to Instagram's moderation team
 * - They review and take action
 */
router.post(
  '/:analysisId/report/instagram',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { analysisId } = req.params;
      const { contentUrl, confidenceScore, reportReason } = req.body;

      // Validation
      if (!contentUrl) {
        return res.status(400).json({ error: 'contentUrl is required' });
      }

      if (!confidenceScore || confidenceScore < 40) {
        return res.status(400).json({
          error: 'Confidence score must be >= 40% to submit report'
        });
      }

      logger.info(`Submitting Instagram report: ${analysisId}`);

      // Submit to Instagram
      const reportResult = await analysisService.submitToInstagram(
        analysisId,
        contentUrl,
        confidenceScore,
        reportReason || 'deepfake_media'
      );

      return res.status(200).json({
        platform: 'instagram',
        analysisId,
        ...reportResult,
        message: 'Report submitted to Instagram moderation team'
      });
    } catch (error) {
      logger.error('Instagram report submission failed', error);
      next(error);
    }
  }
);

/**
 * POST /api/v1/analysis/:analysisId/report/twitter
 *
 * Submit deepfake report to Twitter/X
 *
 * SIMPLE EXPLANATION:
 * One-click button to report to Twitter:
 * - Same process as Instagram
 * - But using Twitter's API v2
 */
router.post(
  '/:analysisId/report/twitter',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { analysisId } = req.params;
      const { contentUrl, confidenceScore, reportReason } = req.body;

      // Validation
      if (!contentUrl) {
        return res.status(400).json({ error: 'contentUrl is required' });
      }

      if (!confidenceScore || confidenceScore < 40) {
        return res.status(400).json({
          error: 'Confidence score must be >= 40% to submit report'
        });
      }

      logger.info(`Submitting Twitter report: ${analysisId}`);

      // Submit to Twitter
      const reportResult = await analysisService.submitToTwitter(
        analysisId,
        contentUrl,
        confidenceScore,
        reportReason || 'deepfake_media'
      );

      return res.status(200).json({
        platform: 'twitter',
        analysisId,
        ...reportResult,
        message: 'Report submitted to Twitter moderation team'
      });
    } catch (error) {
      logger.error('Twitter report submission failed', error);
      next(error);
    }
  }
);

// ============================================================================
// HEALTH CHECK
// ============================================================================

/**
 * GET /api/v1/analysis/health
 *
 * Check if analysis service and forensic engine are healthy
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const forensicHealthy = await analysisService.checkForensicEngineHealth();

    return res.status(200).json({
      status: forensicHealthy ? 'healthy' : 'degraded',
      analysisService: 'online',
      forensicEngine: forensicHealthy ? 'connected' : 'unreachable',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({
      status: 'unhealthy',
      error: 'Health check failed'
    });
  }
});

export default router;
