/**
 * Guardian Monitor Service
 * Tracks and monitors deepfake content across platforms
 * Implements URL scraping, similarity detection, and dashboard tracking
 */

import axios, { AxiosInstance } from 'axios';
import { URL } from 'url';
import logger from '../utils/logger';
import { MinHash } from '../utils/similarity';

interface ScrapedContent {
  url: string;
  domain: string;
  title: string;
  description: string;
  imageUrls: string[];
  textContent: string;
  metadata: Record<string, string>;
  timestamp: Date;
  contentHash: string;
}

interface SimilarityResult {
  url: string;
  similarity: number;
  threshold: number;
  isSuspicious: boolean;
  evidence: string[];
}

interface TrackerRecord {
  id: string;
  userId: string;
  originalUrl: string;
  suspiciousUrl: string;
  similarity: number;
  status: 'Sent' | 'Acknowledged' | 'Under Review' | 'Resolved';
  platform: string;
  dmcaRequestId?: string;
  sentAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  escalationEligible: boolean;
  escalationTriggeredAt?: Date;
  notes: string;
}

export class GuardianMonitor {
  private axiosClient: AxiosInstance;
  private minHash: MinHash;
  private similarityThreshold: number = 0.75; // 75% similarity = suspicious
  private requestTimeout: number = 10000; // 10 seconds

  constructor() {
    this.axiosClient = axios.create({
      timeout: this.requestTimeout,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    this.minHash = new MinHash(128); // 128 hash functions
  }

  /**
   * PHASE 3: Scrape content from URL
   *
   * SIMPLE EXPLANATION:
   * 1. Visit the URL
   * 2. Extract text, images, title, description
   * 3. Calculate a fingerprint (hash) of the content
   * 4. Return structured data for comparison
   */
  async scrapeUrl(url: string): Promise<ScrapedContent> {
    try {
      logger.info(`[Guardian] Scraping URL: ${url}`);

      // Validate URL format
      try {
        new URL(url);
      } catch {
        throw new Error(`Invalid URL format: ${url}`);
      }

      // Fetch page content
      const response = await this.axiosClient.get(url);
      const html = response.data;

      // Parse HTML (basic parsing - in production, use cheerio or jsdom)
      const title = this.extractTitle(html);
      const description = this.extractMetaDescription(html);
      const textContent = this.extractTextContent(html);
      const imageUrls = this.extractImageUrls(html, url);

      // Create structured content object
      const scrapedContent: ScrapedContent = {
        url,
        domain: new URL(url).hostname || 'unknown',
        title: title || 'No title',
        description: description || 'No description',
        imageUrls,
        textContent,
        metadata: {
          statusCode: response.status.toString(),
          contentType: response.headers['content-type'] || 'unknown',
          contentLength: response.headers['content-length'] || 'unknown'
        },
        timestamp: new Date(),
        contentHash: this.calculateContentHash(textContent + title + description)
      };

      logger.info(`[Guardian] Successfully scraped ${url}`, {
        domain: scrapedContent.domain,
        textLength: textContent.length,
        imageCount: imageUrls.length
      });

      return scrapedContent;
    } catch (error) {
      logger.error(`[Guardian] Failed to scrape URL: ${url}`, error);
      throw error;
    }
  }

  /**
   * PHASE 3: Compare suspicious content against original
   *
   * SIMPLE EXPLANATION:
   * 1. Take suspicious content fingerprint
   * 2. Take original content fingerprint
   * 3. Calculate similarity (0-1 scale)
   * 4. Return if they match (similar = suspicious)
   */
  async compareContent(
    originalContent: ScrapedContent,
    suspiciousContent: ScrapedContent
  ): Promise<SimilarityResult> {
    try {
      logger.info('[Guardian] Comparing content for similarity', {
        original: originalContent.url,
        suspicious: suspiciousContent.url
      });

      // Extract text features
      const originalSignature = this.minHash.getSignature(
        originalContent.textContent
      );
      const suspiciousSignature = this.minHash.getSignature(
        suspiciousContent.textContent
      );

      // Calculate Jaccard similarity
      const similarity = this.calculateJaccardSimilarity(
        originalSignature,
        suspiciousSignature
      );

      // Collect evidence
      const evidence: string[] = [];

      // Evidence 1: Title similarity
      const titleMatch = this.textSimilarity(
        originalContent.title,
        suspiciousContent.title
      );
      if (titleMatch > 0.7) {
        evidence.push(`Title match: ${(titleMatch * 100).toFixed(1)}%`);
      }

      // Evidence 2: Text content similarity
      if (similarity > 0.6) {
        evidence.push(
          `Text content match: ${(similarity * 100).toFixed(1)}%`
        );
      }

      // Evidence 3: Domain similarity
      const domainSimilar = originalContent.domain !== suspiciousContent.domain;
      if (domainSimilar) {
        evidence.push(
          `Different domains: ${originalContent.domain} vs ${suspiciousContent.domain}`
        );
      }

      // Evidence 4: Image count (if significantly different)
      const imageDiff = Math.abs(
        originalContent.imageUrls.length - suspiciousContent.imageUrls.length
      );
      if (imageDiff > 0) {
        evidence.push(`Image count difference: ${imageDiff}`);
      }

      const isSuspicious = similarity >= this.similarityThreshold;

      const result: SimilarityResult = {
        url: suspiciousContent.url,
        similarity,
        threshold: this.similarityThreshold,
        isSuspicious,
        evidence
      };

      logger.info('[Guardian] Comparison complete', {
        similarity: `${(similarity * 100).toFixed(1)}%`,
        isSuspicious,
        evidenceCount: evidence.length
      });

      return result;
    } catch (error) {
      logger.error('[Guardian] Comparison failed', error);
      throw error;
    }
  }

  /**
   * PHASE 3 & 4: Create tracker record in database
   *
   * SIMPLE EXPLANATION:
   * Save the suspicious content details with tracking info:
   * - Status starts as "Sent"
   * - Track timestamps
   * - Monitor for 72-hour escalation eligibility
   */
  async createTrackerRecord(
    userId: string,
    originalUrl: string,
    suspiciousUrl: string,
    similarityScore: number,
    platform: string,
    notes: string
  ): Promise<TrackerRecord> {
    try {
      logger.info('[Guardian] Creating tracker record', {
        userId,
        originalUrl,
        suspiciousUrl,
        similarity: similarityScore,
        platform
      });

      // In production, this would write to PostgreSQL
      // For now, return the structure that would be saved
      const record: TrackerRecord = {
        id: `tracker_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        originalUrl,
        suspiciousUrl,
        similarity: similarityScore,
        status: 'Sent', // Initial status
        platform,
        sentAt: new Date(),
        escalationEligible: false, // Will be true after 72 hours
        notes
      };

      logger.info('[Guardian] Tracker record created', { recordId: record.id });

      return record;
    } catch (error) {
      logger.error('[Guardian] Failed to create tracker record', error);
      throw error;
    }
  }

  /**
   * Check if record is eligible for 72-hour escalation
   * PHASE 4: Used by escalation worker to determine if action needed
   */
  isEligibleForEscalation(record: TrackerRecord): boolean {
    // Only escalate if still in "Sent" status
    if (record.status !== 'Sent') {
      return false;
    }

    // Check if more than 72 hours have passed
    const now = new Date();
    const hoursSent = (now.getTime() - record.sentAt.getTime()) / (1000 * 60 * 60);

    return hoursSent > 72;
  }

  /**
   * Get all records pending escalation
   * PHASE 4: Used by background worker
   */
  async getEscalationPendingRecords(): Promise<TrackerRecord[]> {
    try {
      logger.info('[Guardian] Fetching escalation-pending records');

      // In production, this queries PostgreSQL
      // SELECT * FROM tracker WHERE status = 'Sent' AND sentAt < NOW() - INTERVAL '72 hours'

      // Placeholder return
      return [];
    } catch (error) {
      logger.error('[Guardian] Failed to fetch pending records', error);
      throw error;
    }
  }

  /**
   * Update tracker status
   * PHASE 4: Called when escalation is triggered
   */
  async updateTrackerStatus(
    recordId: string,
    status: TrackerRecord['status'],
    notes?: string
  ): Promise<void> {
    try {
      logger.info('[Guardian] Updating tracker status', {
        recordId,
        status,
        notes
      });

      // In production, UPDATE tracker SET status = $1 WHERE id = $2

      logger.info('[Guardian] Tracker status updated', { recordId });
    } catch (error) {
      logger.error('[Guardian] Failed to update tracker status', error);
      throw error;
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private extractTitle(html: string): string | null {
    const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    return match ? match[1].trim() : null;
  }

  private extractMetaDescription(html: string): string | null {
    const match = html.match(
      /<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i
    );
    return match ? match[1].trim() : null;
  }

  private extractTextContent(html: string): string {
    // Remove script and style tags
    let text = html.replace(/<script[^>]*>.*?<\/script>/gi, '');
    text = text.replace(/<style[^>]*>.*?<\/style>/gi, '');
    // Remove HTML tags
    text = text.replace(/<[^>]+>/g, ' ');
    // Clean up whitespace
    text = text.replace(/\s+/g, ' ').trim();
    return text;
  }

  private extractImageUrls(html: string, baseUrl: string): string[] {
    const urls: string[] = [];
    const regex = /<img[^>]+src=["']([^"']+)["']/gi;
    let match;

    while ((match = regex.exec(html)) !== null) {
      try {
        // Resolve relative URLs
        const absoluteUrl = new URL(match[1], baseUrl).href;
        urls.push(absoluteUrl);
      } catch (e) {
        // Skip invalid URLs
      }
    }

    return urls.slice(0, 10); // Limit to first 10 images
  }

  private calculateContentHash(content: string): string {
    // Simple hash function (in production, use crypto)
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16);
  }

  private calculateJaccardSimilarity(sig1: number[], sig2: number[]): number {
    if (sig1.length === 0 || sig2.length === 0) return 0;

    let matches = 0;
    for (let i = 0; i < sig1.length; i++) {
      if (sig1[i] === sig2[i]) matches++;
    }

    return matches / sig1.length;
  }

  private textSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;

    const shorter = text1.length <= text2.length ? text1 : text2;
    const longer = text1.length > text2.length ? text1 : text2;

    const commonChars = Array.from(shorter).filter((char) =>
      longer.includes(char)
    ).length;

    return commonChars / longer.length;
  }
}

// Export singleton instance
export const guardianMonitor = new GuardianMonitor();
