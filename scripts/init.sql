-- PostgreSQL Schema Initialization for Digital Trust & Ownership Suite

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'analyst', 'user')),
  organization VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  verification_token VARCHAR(255),
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Analysis/Detection Records
CREATE TABLE IF NOT EXISTS analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(512),
  file_hash VARCHAR(128),
  file_size BIGINT,
  file_type VARCHAR(50) CHECK (file_type IN ('image', 'video', 'audio')),
  upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processing_status VARCHAR(50) DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
  confidence_score DECIMAL(5, 2),
  is_deepfake BOOLEAN,
  deepfake_type VARCHAR(100) CHECK (deepfake_type IN ('face_swap', 'lip_sync', 'voice_conversion', 'full_body', 'unknown', NULL)),
  processing_time_ms INTEGER,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_id UUID NOT NULL REFERENCES analysis(id) ON DELETE CASCADE,
  report_type VARCHAR(50) CHECK (report_type IN ('forensic', 'legal', 'platform_submission')),
  content JSONB NOT NULL,
  digital_signature VARCHAR(512),
  signature_timestamp TIMESTAMP,
  platform_id VARCHAR(50),
  platform_name VARCHAR(100) CHECK (platform_name IN ('twitter', 'facebook', 'tiktok', 'youtube', 'instagram', 'other')),
  submission_status VARCHAR(50) DEFAULT 'pending' CHECK (submission_status IN ('pending', 'submitted', 'accepted', 'rejected', 'appealed')),
  external_reference_id VARCHAR(255),
  submission_timestamp TIMESTAMP,
  response_timestamp TIMESTAMP,
  response_content JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Log Table
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  result VARCHAR(50) CHECK (result IN ('success', 'failure')),
  error_details TEXT,
  digital_signature VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chain of Custody Table
CREATE TABLE IF NOT EXISTS chain_of_custody (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_id UUID NOT NULL REFERENCES analysis(id) ON DELETE CASCADE,
  report_id UUID REFERENCES reports(id) ON DELETE SET NULL,
  event_type VARCHAR(100) NOT NULL,
  event_description TEXT,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_system VARCHAR(100),
  data_hash VARCHAR(128),
  digital_signature VARCHAR(512),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN DEFAULT false
);

-- Perceptual Hash Database (for Guardian Monitor)
CREATE TABLE IF NOT EXISTS perceptual_hashes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_id UUID REFERENCES analysis(id) ON DELETE SET NULL,
  phash VARCHAR(64) NOT NULL UNIQUE,
  dhash VARCHAR(64),
  whash VARCHAR(64),
  content_hash VARCHAR(128),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Platform Credentials (encrypted)
CREATE TABLE IF NOT EXISTS platform_credentials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_name VARCHAR(100) NOT NULL CHECK (platform_name IN ('twitter', 'facebook', 'tiktok', 'youtube', 'instagram', 'other')),
  api_key_encrypted BYTEA,
  api_secret_encrypted BYTEA,
  access_token_encrypted BYTEA,
  refresh_token_encrypted BYTEA,
  credentials_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, platform_name)
);

-- Create Indexes for Performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_analysis_user_id ON analysis(user_id);
CREATE INDEX idx_analysis_status ON analysis(processing_status);
CREATE INDEX idx_analysis_created_at ON analysis(created_at);
CREATE INDEX idx_reports_analysis_id ON reports(analysis_id);
CREATE INDEX idx_reports_platform ON reports(platform_name);
CREATE INDEX idx_reports_status ON reports(submission_status);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);
CREATE INDEX idx_audit_log_resource ON audit_log(resource_type, resource_id);
CREATE INDEX idx_chain_of_custody_analysis ON chain_of_custody(analysis_id);
CREATE INDEX idx_perceptual_hashes_phash ON perceptual_hashes(phash);
CREATE INDEX idx_platform_creds_user ON platform_credentials(user_id);

-- Create Updated_at Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analysis_updated_at BEFORE UPDATE ON analysis
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_platform_creds_updated_at BEFORE UPDATE ON platform_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions to application user
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO admin;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO admin;

-- Create views for common queries
CREATE VIEW v_active_users AS
  SELECT * FROM users WHERE is_active = true AND deleted_at IS NULL;

CREATE VIEW v_pending_analysis AS
  SELECT * FROM analysis WHERE processing_status = 'pending' ORDER BY created_at ASC;

CREATE VIEW v_deepfake_detections AS
  SELECT * FROM analysis WHERE is_deepfake = true ORDER BY created_at DESC;

CREATE VIEW v_platform_submissions AS
  SELECT 
    a.id,
    a.file_name,
    r.platform_name,
    r.submission_status,
    r.submitted_timestamp,
    a.confidence_score
  FROM analysis a
  JOIN reports r ON a.id = r.analysis_id
  WHERE r.report_type = 'platform_submission'
  ORDER BY r.submission_timestamp DESC;
