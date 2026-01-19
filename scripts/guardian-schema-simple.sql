-- ============================================================================
-- Phase 3 & 4: Guardian Monitor + Escalation Schema (Simplified)
-- Tracks deepfake content monitoring and escalation lifecycle
-- ============================================================================

-- ============================================================================
-- TABLE: tracked_content
-- Purpose: Stores original content that users want to monitor
-- ============================================================================
CREATE TABLE IF NOT EXISTS tracked_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  original_url TEXT NOT NULL,
  domain TEXT NOT NULL,
  title TEXT,
  description TEXT,
  content_hash VARCHAR(255) UNIQUE NOT NULL,
  image_count INTEGER DEFAULT 0,
  text_content_snippet TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT tracked_content_user_url_unique UNIQUE (user_id, original_url)
);

CREATE INDEX IF NOT EXISTS idx_tracked_content_user_id ON tracked_content(user_id);
CREATE INDEX IF NOT EXISTS idx_tracked_content_hash ON tracked_content(content_hash);

-- ============================================================================
-- TABLE: tracker_dashboard
-- Purpose: Main tracking table for suspicious content
-- Status lifecycle: Sent → Acknowledged → Under Review → Resolved
-- ============================================================================
CREATE TABLE IF NOT EXISTS tracker_dashboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tracked_content_id UUID,
  suspicious_url TEXT NOT NULL,
  platform VARCHAR(50) NOT NULL,
  domain TEXT NOT NULL,
  similarity_score DECIMAL(3, 2) NOT NULL DEFAULT 0.0 CHECK (
    similarity_score >= 0 AND similarity_score <= 1
  ),
  
  -- Status tracking (Main Lifecycle)
  status VARCHAR(50) NOT NULL DEFAULT 'Sent' CHECK (
    status IN ('Sent', 'Acknowledged', 'Under Review', 'Resolved', 'Failed')
  ),
  
  -- Timestamps for lifecycle events
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acknowledged_at TIMESTAMP,
  review_started_at TIMESTAMP,
  resolved_at TIMESTAMP,
  
  -- DMCA tracking
  dmca_request_id VARCHAR(255),
  dmca_request_reference VARCHAR(255),
  
  -- Escalation tracking
  escalation_eligible BOOLEAN DEFAULT FALSE,
  escalation_triggered_at TIMESTAMP,
  escalation_method VARCHAR(50), -- 'google_deindex', 'legal', 'manual'
  google_deindex_requested BOOLEAN DEFAULT FALSE,
  google_deindex_request_id VARCHAR(255),
  google_deindex_status VARCHAR(50), -- 'pending', 'submitted', 'acknowledged', 'processed'
  
  -- Metadata
  notes TEXT,
  evidence JSONB DEFAULT '{}',
  platform_response JSONB DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tracker_user_id ON tracker_dashboard(user_id);
CREATE INDEX IF NOT EXISTS idx_tracker_status ON tracker_dashboard(status);
CREATE INDEX IF NOT EXISTS idx_tracker_sent_at ON tracker_dashboard(sent_at);
CREATE INDEX IF NOT EXISTS idx_tracker_escalation_eligible ON tracker_dashboard(escalation_eligible);
CREATE INDEX IF NOT EXISTS idx_tracker_platform ON tracker_dashboard(platform);
CREATE INDEX IF NOT EXISTS idx_tracker_created_at ON tracker_dashboard(created_at);

-- ============================================================================
-- TABLE: escalation_log
-- Purpose: Audit trail of all escalation activities
-- ============================================================================
CREATE TABLE IF NOT EXISTS escalation_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL,
  user_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  reason TEXT,
  hours_since_sent INTEGER,
  result_details JSONB DEFAULT '{}',
  error_message TEXT,
  triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  external_request_id VARCHAR(255),
  external_response JSONB DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_escalation_log_tracker_id ON escalation_log(tracker_id);
CREATE INDEX IF NOT EXISTS idx_escalation_log_user_id ON escalation_log(user_id);
CREATE INDEX IF NOT EXISTS idx_escalation_log_action ON escalation_log(action);
CREATE INDEX IF NOT EXISTS idx_escalation_log_triggered_at ON escalation_log(triggered_at);

-- ============================================================================
-- TABLE: escalation_queue
-- Purpose: Queue for pending escalations (for background worker)
-- ============================================================================
CREATE TABLE IF NOT EXISTS escalation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL UNIQUE,
  user_id UUID NOT NULL,
  eligible_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'processing', 'completed', 'failed', 'skipped')
  ),
  attempt_count INTEGER DEFAULT 0,
  last_attempt_at TIMESTAMP,
  next_retry_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_escalation_queue_status ON escalation_queue(status);
CREATE INDEX IF NOT EXISTS idx_escalation_queue_eligible_at ON escalation_queue(eligible_at);

-- ============================================================================
-- TABLE: deindex_requests
-- Purpose: Tracks Google Search Console de-indexing requests
-- ============================================================================
CREATE TABLE IF NOT EXISTS deindex_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL,
  user_id UUID NOT NULL,
  suspicious_url TEXT NOT NULL,
  request_type VARCHAR(50) NOT NULL DEFAULT 'removal_request',
  google_request_id VARCHAR(255),
  submission_status VARCHAR(50) DEFAULT 'pending',
  submitted_at TIMESTAMP,
  acknowledged_at TIMESTAMP,
  processed_at TIMESTAMP,
  response_body JSONB DEFAULT '{}',
  error_details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_deindex_requests_tracker_id ON deindex_requests(tracker_id);
CREATE INDEX IF NOT EXISTS idx_deindex_requests_user_id ON deindex_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_deindex_requests_submission_status ON deindex_requests(submission_status);

-- ============================================================================
-- TABLE: dashboard_notifications
-- Purpose: User notifications for tracking and escalation events
-- ============================================================================
CREATE TABLE IF NOT EXISTS dashboard_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tracker_id UUID,
  escalation_log_id UUID,
  type VARCHAR(50) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON dashboard_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON dashboard_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON dashboard_notifications(created_at);

-- ============================================================================
-- VIEW: v_tracker_status_summary
-- Purpose: Summary of tracked content by status
-- ============================================================================
CREATE OR REPLACE VIEW v_tracker_status_summary AS
SELECT 
  user_id,
  COUNT(*) FILTER (WHERE status = 'Sent') as sent_count,
  COUNT(*) FILTER (WHERE status = 'Acknowledged') as acknowledged_count,
  COUNT(*) FILTER (WHERE status = 'Under Review') as review_count,
  COUNT(*) FILTER (WHERE status = 'Resolved') as resolved_count,
  COUNT(*) FILTER (WHERE escalation_eligible = TRUE) as escalation_eligible_count,
  COUNT(*) as total_tracked,
  MAX(created_at) as last_tracked,
  MIN(created_at) as first_tracked
FROM tracker_dashboard
GROUP BY user_id;

-- ============================================================================
-- VIEW: v_escalation_pending
-- Purpose: Records eligible for escalation (>72 hours in 'Sent' status)
-- ============================================================================
CREATE OR REPLACE VIEW v_escalation_pending AS
SELECT 
  id,
  user_id,
  suspicious_url,
  platform,
  sent_at,
  EXTRACT(EPOCH FROM (NOW() - sent_at)) / 3600 as hours_since_sent,
  similarity_score,
  status
FROM tracker_dashboard
WHERE status = 'Sent'
  AND (NOW() - sent_at) > INTERVAL '72 hours'
ORDER BY sent_at ASC;

-- ============================================================================
-- VIEW: v_recent_escalations
-- Purpose: Latest escalations with tracker details
-- ============================================================================
CREATE OR REPLACE VIEW v_recent_escalations AS
SELECT 
  el.id as escalation_id,
  el.tracker_id,
  el.user_id,
  td.platform,
  td.suspicious_url,
  el.action,
  el.status,
  el.triggered_at,
  el.completed_at,
  EXTRACT(EPOCH FROM (el.completed_at - el.triggered_at)) as duration_seconds
FROM escalation_log el
LEFT JOIN tracker_dashboard td ON el.tracker_id = td.id
ORDER BY el.triggered_at DESC
LIMIT 100;

-- ============================================================================
-- FUNCTION: update_escalation_eligible
-- Purpose: Auto-update escalation_eligible flag when 72 hours have passed
-- ============================================================================
CREATE OR REPLACE FUNCTION update_escalation_eligible()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Sent' AND (NOW() - NEW.sent_at) > INTERVAL '72 hours' THEN
    NEW.escalation_eligible := TRUE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- FUNCTION: add_to_escalation_queue
-- Purpose: Auto-add to queue when record becomes escalation-eligible
-- ============================================================================
CREATE OR REPLACE FUNCTION add_to_escalation_queue()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.escalation_eligible = TRUE AND OLD.escalation_eligible = FALSE THEN
    INSERT INTO escalation_queue (tracker_id, user_id, eligible_at)
    VALUES (NEW.id, NEW.user_id, CURRENT_TIMESTAMP)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- FUNCTION: update_updated_at_timestamp
-- Purpose: Auto-update the updated_at timestamp
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trg_tracker_escalation_check ON tracker_dashboard;
CREATE TRIGGER trg_tracker_escalation_check
  BEFORE UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION update_escalation_eligible();

DROP TRIGGER IF EXISTS trg_tracker_add_to_queue ON tracker_dashboard;
CREATE TRIGGER trg_tracker_add_to_queue
  AFTER UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION add_to_escalation_queue();

DROP TRIGGER IF EXISTS trg_tracker_update_timestamp ON tracker_dashboard;
CREATE TRIGGER trg_tracker_update_timestamp
  BEFORE UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_timestamp();

DROP TRIGGER IF EXISTS trg_tracked_content_update_timestamp ON tracked_content;
CREATE TRIGGER trg_tracked_content_update_timestamp
  BEFORE UPDATE ON tracked_content
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_timestamp();

-- ============================================================================
-- SAMPLE DATA (for testing)
-- ============================================================================

-- Insert sample tracked content
INSERT INTO tracked_content (
  user_id, original_url, domain, title, description, content_hash, image_count
) VALUES (
  '550e8400-e29b-41d4-a716-446655440000'::UUID,
  'https://example.com/my-video',
  'example.com',
  'My Original Video',
  'This is my original video that I created',
  'hash_abc123def456',
  3
) ON CONFLICT DO NOTHING;

-- Insert sample tracker record
INSERT INTO tracker_dashboard (
  user_id, tracked_content_id, suspicious_url, platform, domain, similarity_score, status, sent_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440000'::UUID,
  (SELECT id FROM tracked_content LIMIT 1),
  'https://twitter.com/deepfake-video',
  'twitter',
  'twitter.com',
  0.87,
  'Sent',
  NOW() - INTERVAL '72 hours'
) ON CONFLICT DO NOTHING;

-- ============================================================================
-- VERIFICATION
-- ============================================================================
SELECT 'Schema created successfully!' as status;
SELECT COUNT(*) as tracked_content_records FROM tracked_content;
SELECT COUNT(*) as tracker_records FROM tracker_dashboard;
