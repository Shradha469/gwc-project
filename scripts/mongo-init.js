// MongoDB Schema Initialization for Digital Trust & Ownership Suite

db = db.getSiblingDB('digital_trust');

// Create users collection
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'username', 'passwordHash'],
      properties: {
        _id: { bsonType: 'objectId' },
        email: { bsonType: 'string', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$' },
        username: { bsonType: 'string' },
        firstName: { bsonType: 'string' },
        lastName: { bsonType: 'string' },
        role: { enum: ['admin', 'analyst', 'user'] },
        isActive: { bsonType: 'bool' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Create forensic reports collection
db.createCollection('forensicReports', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['analysisId', 'timestamp'],
      properties: {
        _id: { bsonType: 'objectId' },
        analysisId: { bsonType: 'string' },
        userId: { bsonType: 'string' },
        fileName: { bsonType: 'string' },
        fileHash: { bsonType: 'string' },
        timestamp: { bsonType: 'date' },
        confidenceScore: { bsonType: 'double', minimum: 0, maximum: 100 },
        deepfakeDetected: { bsonType: 'bool' },
        deepfakeType: { 
          enum: ['face_swap', 'lip_sync', 'voice_conversion', 'full_body', 'unknown', null]
        },
        modelResults: {
          bsonType: 'object',
          properties: {
            xceptionNet: {
              bsonType: 'object',
              properties: {
                score: { bsonType: 'double' },
                label: { bsonType: 'string' },
                confidence: { bsonType: 'double' }
              }
            },
            faceForensics: {
              bsonType: 'object',
              properties: {
                score: { bsonType: 'double' },
                label: { bsonType: 'string' },
                confidence: { bsonType: 'double' }
              }
            },
            inceptionV3: {
              bsonType: 'object',
              properties: {
                score: { bsonType: 'double' },
                label: { bsonType: 'string' },
                confidence: { bsonType: 'double' }
              }
            }
          }
        },
        artifactAnalysis: {
          bsonType: 'object',
          properties: {
            compressionArtifacts: { bsonType: 'bool' },
            frequencyAnomalies: { bsonType: 'array' },
            temporalInconsistencies: { bsonType: 'array' }
          }
        },
        digitalSignature: { bsonType: 'string' },
        signatureTimestamp: { bsonType: 'date' },
        verificationStatus: { enum: ['verified', 'unverified', 'pending'] },
        platformReports: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            properties: {
              platformName: { 
                enum: ['twitter', 'facebook', 'tiktok', 'youtube', 'instagram', 'other']
              },
              submissionStatus: { 
                enum: ['pending', 'submitted', 'accepted', 'rejected', 'appealed']
              },
              submittedAt: { bsonType: 'date' },
              referenceId: { bsonType: 'string' },
              response: { bsonType: 'object' }
            }
          }
        },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Create detection history collection
db.createCollection('detectionHistory', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'timestamp'],
      properties: {
        _id: { bsonType: 'objectId' },
        userId: { bsonType: 'string' },
        analysisId: { bsonType: 'string' },
        timestamp: { bsonType: 'date' },
        action: { 
          enum: ['detection_initiated', 'detection_completed', 'report_generated', 'platform_submitted', 'appeal_filed']
        },
        metadata: { bsonType: 'object' },
        status: { enum: ['success', 'failure', 'warning'] },
        errorMessage: { bsonType: 'string' }
      }
    }
  }
});

// Create monitoring events collection
db.createCollection('monitoringEvents', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['eventType', 'timestamp'],
      properties: {
        _id: { bsonType: 'objectId' },
        eventType: { 
          enum: ['content_crawled', 'hash_match_found', 'duplicate_detected', 'alert_generated']
        },
        timestamp: { bsonType: 'date' },
        platformName: { 
          enum: ['twitter', 'facebook', 'tiktok', 'youtube', 'instagram', 'other']
        },
        contentUrl: { bsonType: 'string' },
        similarityScore: { bsonType: 'double', minimum: 0, maximum: 1 },
        originalAnalysisId: { bsonType: 'string' },
        severity: { enum: ['low', 'medium', 'high', 'critical'] },
        status: { enum: ['active', 'resolved', 'escalated'] },
        createdAt: { bsonType: 'date' }
      }
    }
  }
});

// Create indexes for performance
db.forensicReports.createIndex({ 'timestamp': -1 });
db.forensicReports.createIndex({ 'userId': 1, 'timestamp': -1 });
db.forensicReports.createIndex({ 'deepfakeDetected': 1 });
db.forensicReports.createIndex({ 'fileHash': 1 });
db.forensicReports.createIndex({ 'confidenceScore': -1 });

db.detectionHistory.createIndex({ 'userId': 1, 'timestamp': -1 });
db.detectionHistory.createIndex({ 'analysisId': 1 });
db.detectionHistory.createIndex({ 'timestamp': -1 });

db.monitoringEvents.createIndex({ 'timestamp': -1 });
db.monitoringEvents.createIndex({ 'platformName': 1, 'timestamp': -1 });
db.monitoringEvents.createIndex({ 'originalAnalysisId': 1 });
db.monitoringEvents.createIndex({ 'severity': 1 });

print('Digital Trust & Ownership Suite MongoDB collections created successfully!');
