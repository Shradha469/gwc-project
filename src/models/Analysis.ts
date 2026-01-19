/**
 * Analysis Model - PostgreSQL
 * Stores detection/analysis records
 */

export interface AnalysisRecord {
  id: string;
  userId: string;
  fileName: string;
  filePath: string;
  fileHash: string;
  fileSize: number;
  fileType: 'image' | 'video' | 'audio';
  uploadTimestamp: Date;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  confidenceScore?: number;
  isDeepfake?: boolean;
  deepfakeType?: 'face_swap' | 'lip_sync' | 'voice_conversion' | 'full_body' | 'unknown';
  processingTimeMs?: number;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAnalysisDTO {
  userId: string;
  fileName: string;
  filePath: string;
  fileHash: string;
  fileSize: number;
  fileType: 'image' | 'video' | 'audio';
}

export interface UpdateAnalysisDTO {
  processingStatus?: 'pending' | 'processing' | 'completed' | 'failed';
  confidenceScore?: number;
  isDeepfake?: boolean;
  deepfakeType?: string;
  processingTimeMs?: number;
  errorMessage?: string;
}
