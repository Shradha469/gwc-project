/**
 * Analysis Service
 * Orchestrates deepfake detection workflow
 */

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import logger from '../utils/logger';

interface ForensicEngineResponse {
  analysis_id: string;
  timestamp: string;
  confidence_score: number;
  is_deepfake: boolean;
  deepfake_type?: string;
  model_results: Record<string, any>;
  artifact_analysis: Record<string, any>;
  digital_signature: string;
  processing_time_ms: number;
  status: string;
}

interface AnalysisResult {
  analysisId: string;
  userId: string;
  fileName: string;
  fileHash: string;
  confidenceScore: number;
  isDeepfake: boolean;
  deepfakeType?: string;
  processingTimeMs: number;
  modelResults: Record<string, any>;
  artifactAnalysis: Record<string, any>;
  digitalSignature: string;
  timestamp: string;
}

export class AnalysisService {
  private forensicEngineUrl: string;
  private forensicTimeout: number;

  constructor() {
    /**
     * SIMPLE EXPLANATION:
     * We initialize the service with:
     * - URL where the Python forensic engine is running
     * - Timeout (how long we wait for results)
     */
    this.forensicEngineUrl = process.env.FORENSIC_SERVICE_URL || 'http://localhost:5000';
    this.forensicTimeout = parseInt(process.env.FORENSIC_TIMEOUT || '300000', 10);

    logger.info(`Analysis Service initialized - Forensic Engine: ${this.forensicEngineUrl}`);
  }

  /**
   * Analyze a single image for deepfake indicators
   *
   * SIMPLE EXPLANATION:
   * This is the main workflow:
   * 1. Read the image file from disk
   * 2. Create a hash (fingerprint) of the file
   * 3. Send it to the Python forensic engine
   * 4. Wait for the analysis result
   * 5. Return the findings
   *
   * @param filePath - Path to the image file
   * @param userId - User who submitted the image
   * @param analysisId - Unique ID for this analysis
   * @returns Analysis results with confidence score
   */
  async analyzeImage(
    filePath: string,
    userId: string,
    analysisId: string
  ): Promise<AnalysisResult> {
    try {
      logger.info(`Starting image analysis: ${analysisId}`);

      // Step 1: Verify file exists
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      // Step 2: Calculate file hash (fingerprint)
      const fileHash = this.calculateFileHash(filePath);
      logger.info(`File hash calculated: ${fileHash}`);

      // Step 3: Send to forensic engine
      logger.info('Sending image to forensic engine...');
      const forensicResult = await this.sendToForensicEngine(filePath, analysisId, userId);

      // Step 4: Transform response
      const result: AnalysisResult = {
        analysisId: forensicResult.analysis_id,
        userId,
        fileName: path.basename(filePath),
        fileHash,
        confidenceScore: forensicResult.confidence_score,
        isDeepfake: forensicResult.is_deepfake,
        deepfakeType: forensicResult.deepfake_type,
        processingTimeMs: forensicResult.processing_time_ms,
        modelResults: forensicResult.model_results,
        artifactAnalysis: forensicResult.artifact_analysis,
        digitalSignature: forensicResult.digital_signature,
        timestamp: forensicResult.timestamp
      };

      logger.info(
        `Analysis complete: ${analysisId} - ` +
        `Confidence: ${result.confidenceScore}%, ` +
        `Deepfake: ${result.isDeepfake}`
      );

      return result;
    } catch (error) {
      logger.error(`Analysis failed: ${analysisId}`, error);
      throw error;
    }
  }

  /**
   * Compare suspicious image against authentic reference image
   *
   * SIMPLE EXPLANATION:
   * Like comparing a suspect's photo to a mugshot:
   * 1. We analyze the suspicious image
   * 2. We analyze the reference image
   * 3. We compare facial features, lighting, and noise
   * 4. If they don't match, we boost the deepfake confidence
   *
   * @param suspiciousFilePath - Image suspected to be deepfake
   * @param referenceFilePath - Authentic reference image
   * @param userId - User who submitted
   * @param analysisId - Unique analysis ID
   * @returns Enhanced analysis result
   */
  async analyzeWithReference(
    suspiciousFilePath: string,
    referenceFilePath: string,
    userId: string,
    analysisId: string
  ): Promise<AnalysisResult> {
    try {
      logger.info(`Starting reference-guided analysis: ${analysisId}`);

      // Verify both files exist
      if (!fs.existsSync(suspiciousFilePath)) {
        throw new Error(`Suspicious file not found: ${suspiciousFilePath}`);
      }
      if (!fs.existsSync(referenceFilePath)) {
        throw new Error(`Reference file not found: ${referenceFilePath}`);
      }

      // Send both images to forensic engine
      logger.info('Sending both images to forensic engine...');
      const forensicResult = await this.sendReferenceAnalysisToForensicEngine(
        suspiciousFilePath,
        referenceFilePath,
        analysisId,
        userId
      );

      // Calculate file hash
      const fileHash = this.calculateFileHash(suspiciousFilePath);

      // Transform response
      const result: AnalysisResult = {
        analysisId: forensicResult.analysis_id,
        userId,
        fileName: path.basename(suspiciousFilePath),
        fileHash,
        confidenceScore: forensicResult.confidence_score,
        isDeepfake: forensicResult.is_deepfake,
        deepfakeType: forensicResult.deepfake_type,
        processingTimeMs: forensicResult.processing_time_ms,
        modelResults: forensicResult.model_results,
        artifactAnalysis: forensicResult.artifact_analysis,
        digitalSignature: forensicResult.digital_signature,
        timestamp: forensicResult.timestamp
      };

      logger.info(
        `Reference analysis complete: ${analysisId} - ` +
        `Enhanced Confidence: ${result.confidenceScore}%`
      );

      return result;
    } catch (error) {
      logger.error(`Reference analysis failed: ${analysisId}`, error);
      throw error;
    }
  }

  /**
   * Send image to Python forensic engine
   *
   * @private
   */
  private async sendToForensicEngine(
    filePath: string,
    analysisId: string,
    userId: string
  ): Promise<ForensicEngineResponse> {
    try {
      // Create form data (multipart/form-data for file upload)
      const form = new FormData();
      form.append('file', fs.createReadStream(filePath));
      form.append('analysis_id', analysisId);
      form.append('user_id', userId);

      // Send to forensic engine
      const response = await axios.post<ForensicEngineResponse>(
        `${this.forensicEngineUrl}/analyze`,
        form,
        {
          headers: form.getHeaders(),
          timeout: this.forensicTimeout
        }
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logger.error(`Forensic engine error: ${error.message}`);
        if (error.response?.data) {
          logger.error(`Engine response: ${JSON.stringify(error.response.data)}`);
        }
      }
      throw error;
    }
  }

  /**
   * Send reference-guided analysis to forensic engine
   *
   * @private
   */
  private async sendReferenceAnalysisToForensicEngine(
    suspiciousFilePath: string,
    referenceFilePath: string,
    analysisId: string,
    userId: string
  ): Promise<ForensicEngineResponse> {
    try {
      // Create form data with both files
      const form = new FormData();
      form.append('suspicious_file', fs.createReadStream(suspiciousFilePath));
      form.append('reference_file', fs.createReadStream(referenceFilePath));
      form.append('analysis_id', analysisId);
      form.append('user_id', userId);

      // Send to forensic engine
      const response = await axios.post<ForensicEngineResponse>(
        `${this.forensicEngineUrl}/analyze-with-reference`,
        form,
        {
          headers: form.getHeaders(),
          timeout: this.forensicTimeout
        }
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        logger.error(`Reference analysis engine error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Submit report to Instagram
   *
   * SIMPLE EXPLANATION:
   * One-click reporting to Instagram:
   * - Takes the analysis results
   * - Sends to Instagram's moderation team
   * - Tracks the submission status
   */
  async submitToInstagram(
    analysisId: string,
    contentUrl: string,
    confidenceScore: number,
    reportReason: string = 'deepfake_media'
  ): Promise<Record<string, any>> {
    try {
      logger.info(`Submitting to Instagram: ${analysisId}`);

      // Send to forensic engine endpoint (which has Instagram API integration)
      const response = await axios.post(
        `${this.forensicEngineUrl}/report/instagram`,
        {
          analysis_id: analysisId,
          content_url: contentUrl,
          confidence_score: confidenceScore,
          report_reason: reportReason
        },
        {
          timeout: 10000
        }
      );

      logger.info(`Instagram report submitted: ${response.data.reference_id}`);
      return response.data;
    } catch (error) {
      logger.error(`Instagram submission failed: ${analysisId}`, error);
      throw error;
    }
  }

  /**
   * Submit report to Twitter/X
   *
   * SIMPLE EXPLANATION:
   * One-click reporting to Twitter:
   * - Takes the analysis results
   * - Sends to Twitter's API
   * - Tracks the submission
   */
  async submitToTwitter(
    analysisId: string,
    contentUrl: string,
    confidenceScore: number,
    reportReason: string = 'deepfake_media'
  ): Promise<Record<string, any>> {
    try {
      logger.info(`Submitting to Twitter: ${analysisId}`);

      // Send to forensic engine endpoint (which has Twitter API integration)
      const response = await axios.post(
        `${this.forensicEngineUrl}/report/twitter`,
        {
          analysis_id: analysisId,
          content_url: contentUrl,
          confidence_score: confidenceScore,
          report_reason: reportReason
        },
        {
          timeout: 10000
        }
      );

      logger.info(`Twitter report submitted: ${response.data.reference_id}`);
      return response.data;
    } catch (error) {
      logger.error(`Twitter submission failed: ${analysisId}`, error);
      throw error;
    }
  }

  /**
   * Calculate SHA-256 hash of file
   *
   * SIMPLE EXPLANATION:
   * Creates a unique fingerprint of the file:
   * - If file is changed even slightly, hash changes completely
   * - Useful for proving file authenticity
   *
   * @private
   */
  private calculateFileHash(filePath: string): string {
    try {
      const fileBuffer = fs.readFileSync(filePath);
      const hashSum = crypto.createHash('sha256');
      hashSum.update(fileBuffer);
      return hashSum.digest('hex');
    } catch (error) {
      logger.error(`Hash calculation failed for ${filePath}`, error);
      throw error;
    }
  }

  /**
   * Check if forensic engine is healthy
   */
  async checkForensicEngineHealth(): Promise<boolean> {
    try {
      const response = await axios.get(
        `${this.forensicEngineUrl}/health`,
        {
          timeout: 5000
        }
      );
      return response.status === 200;
    } catch (error) {
      logger.error('Forensic engine health check failed', error);
      return false;
    }
  }
}

// Export singleton instance
export const analysisService = new AnalysisService();
