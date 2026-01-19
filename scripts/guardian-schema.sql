-- ============================================================================
-- Phase 3 & 4: Guardian Monitor + Escalation Schema
-- Tracks deepfake content monitoring and DMCA takedown lifecycle
-- ============================================================================

-- ============================================================================
-- TABLE: tracked_content
-- Purpose: Stores original content that users want to monitor
-- ============================================================================
CREATE TABLE tracked_content (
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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT tracked_content_user_url_unique UNIQUE (user_id, original_url)
);

CREATE INDEX idx_tracked_content_user_id ON tracked_content(user_id);
CREATE INDEX idx_tracked_content_hash ON tracked_content(content_hash);

-- ============================================================================
-- TABLE: tracker_dashboard
-- Purpose: Main tracking table for suspicious content
-- Status lifecycle: Sent → Acknowledged → Under Review → Resolved
-- ============================================================================
CREATE TABLE tracker_dashboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tracked_content_id UUID NOT NULL,
  suspicious_url TEXT NOT NULL,
  platform VARCHAR(50) NOT NULL, -- 'twitter', 'facebook', 'instagram', etc.
  domain TEXT NOT NULL,
  similarity_score DECIMAL(3, 2) NOT NULL CHECK (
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
  
  -- DMCA Request Info
  dmca_request_id VARCHAR(255),
  dmca_request_reference TEXT,
  
  -- Escalation Info (PHASE 4)
  escalation_eligible BOOLEAN DEFAULT FALSE,
  escalation_triggered_at TIMESTAMP,
  escalation_method VARCHAR(50), -- 'google_deindex', 'manual_escalation', etc.
  
  -- Google Search Console De-indexing (PHASE 4)
  google_deindex_requested BOOLEAN DEFAULT FALSE,
  google_deindex_request_id VARCHAR(255),
  google_deindex_status VARCHAR(50), -- 'pending', 'submitted', 'completed', 'failed'
  
  -- Notes and evidence
  notes TEXT,
  evidence JSONB, -- Store evidence array as JSON
  platform_response TEXT,
  
  -- Tracking metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (tracked_content_id) REFERENCES tracked_content(id) ON DELETE CASCADE
);

CREATE INDEX idx_tracker_user_id ON tracker_dashboard(user_id);
CREATE INDEX idx_tracker_status ON tracker_dashboard(status);
CREATE INDEX idx_tracker_sent_at ON tracker_dashboard(sent_at);
CREATE INDEX idx_tracker_escalation_eligible ON tracker_dashboard(escalation_eligible);
CREATE INDEX idx_tracker_platform ON tracker_dashboard(platform);
CREATE INDEX idx_tracker_created_at ON tracker_dashboard(created_at);

-- ============================================================================
-- TABLE: escalation_log
-- Purpose: Audit trail for all escalation activities
-- PHASE 4: Tracks when escalations are triggered and results
-- ============================================================================
CREATE TABLE escalation_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  -- What happened
  action VARCHAR(100) NOT NULL, -- 'escalation_triggered', 'deindex_submitted', 'notification_sent'
  status VARCHAR(50) NOT NULL, -- 'pending', 'in_progress', 'success', 'failed'
  
  -- Why it happened
  reason TEXT,
  hours_since_sent INTEGER, -- How many hours passed before escalation
  
  -- Response details
  result_details JSONB,
  error_message TEXT,
  
  -- Timeline
  triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- External service references
  external_request_id VARCHAR(255), -- For Google API, etc.
  external_response JSONB,
  
  FOREIGN KEY (tracker_id) REFERENCES tracker_dashboard(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_escalation_log_tracker_id ON escalation_log(tracker_id);
CREATE INDEX idx_escalation_log_user_id ON escalation_log(user_id);
CREATE INDEX idx_escalation_log_action ON escalation_log(action);
CREATE INDEX idx_escalation_log_triggered_at ON escalation_log(triggered_at);

-- ============================================================================
-- TABLE: escalation_queue
-- Purpose: Queue of records pending escalation check
-- PHASE 4: Background worker reads from this table
-- ============================================================================
CREATE TABLE escalation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL UNIQUE,
  user_id UUID NOT NULL,
  
  -- Timing info
  eligible_at TIMESTAMP NOT NULL, -- When 72 hours will be up
  processed_at TIMESTAMP,
  
  -- Status
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'processing', 'completed', 'failed', 'skipped')
  ),
  
  -- Retry logic
  attempt_count INTEGER DEFAULT 0,
  last_attempt_at TIMESTAMP,
  next_retry_at TIMESTAMP,
  
  FOREIGN KEY (tracker_id) REFERENCES tracker_dashboard(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_escalation_queue_status ON escalation_queue(status);
CREATE INDEX idx_escalation_queue_eligible_at ON escalation_queue(eligible_at);
CREATE INDEX idx_escalation_queue_processed_at ON escalation_queue(processed_at);

-- ============================================================================
-- TABLE: deindex_requests
-- Purpose: Track Google Search Console de-indexing requests
-- PHASE 4: Links to Google Search Console API calls
-- ============================================================================
CREATE TABLE deindex_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id UUID NOT NULL,
  user_id UUID NOT NULL,
  
  -- Request details
  suspicious_url TEXT NOT NULL,
  request_type VARCHAR(50) NOT NULL, -- 'REMOVE_PERMANENTLY', 'REMOVE_TEMPORARILY'
  
  -- Google API response
  google_request_id VARCHAR(255),
  submission_status VARCHAR(50) DEFAULT 'pending' CHECK (
    submission_status IN ('pending', 'submitted', 'acknowledged', 'processed', 'failed')
  ),
  
  -- Timeline
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acknowledged_at TIMESTAMP,
  processed_at TIMESTAMP,
  
  -- API response details
  response_body JSONB,
  error_details TEXT,
  
  FOREIGN KEY (tracker_id) REFERENCES tracker_dashboard(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_deindex_requests_tracker_id ON deindex_requests(tracker_id);
CREATE INDEX idx_deindex_requests_user_id ON deindex_requests(user_id);
CREATE INDEX idx_deindex_requests_status ON deindex_requests(submission_status);

-- ============================================================================
-- TABLE: dashboard_notifications
-- Purpose: User notifications for tracker events
-- ============================================================================
CREATE TABLE dashboard_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tracker_id UUID,
  escalation_log_id UUID,
  
  -- Notification content
  type VARCHAR(50) NOT NULL, -- 'new_match', 'acknowledged', 'escalated', 'resolved'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  
  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  
  -- Metadata
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (tracker_id) REFERENCES tracker_dashboard(id) ON DELETE SET NULL,
  FOREIGN KEY (escalation_log_id) REFERENCES escalation_log(id) ON DELETE SET NULL
);

CREATE INDEX idx_notifications_user_id ON dashboard_notifications(user_id);
CREATE INDEX idx_notifications_is_read ON dashboard_notifications(is_read);
CREATE INDEX idx_notifications_created_at ON dashboard_notifications(created_at);

-- ============================================================================
-- VIEWS for Dashboard
-- ============================================================================

-- View: Current status of all tracked content
CREATE VIEW v_tracker_status_summary AS
SELECT
  user_id,
  COUNT(*) as total_tracked,
  COUNT(CASE WHEN status = 'Sent' THEN 1 END) as pending_count,
  COUNT(CASE WHEN status = 'Acknowledged' THEN 1 END) as acknowledged_count,
  COUNT(CASE WHEN status = 'Under Review' THEN 1 END) as review_count,
  COUNT(CASE WHEN status = 'Resolved' THEN 1 END) as resolved_count,
  COUNT(CASE WHEN escalation_eligible THEN 1 END) as escalation_eligible_count,
  MAX(sent_at) as last_tracked,
  MIN(sent_at) as first_tracked
FROM tracker_dashboard
GROUP BY user_id;

-- View: Records eligible for escalation (>72 hours, Sent status)
CREATE VIEW v_escalation_pending AS
SELECT
  t.id,
  t.user_id,
  t.suspicious_url,
  t.platform,
  t.sent_at,
  EXTRACT(HOUR FROM (NOW() - t.sent_at)) as hours_since_sent,
  t.similarity_score
FROM tracker_dashboard t
WHERE
  t.status = 'Sent'
  AND (NOW() - t.sent_at) > INTERVAL '72 hours'
  AND t.escalation_triggered_at IS NULL
ORDER BY t.sent_at ASC;

-- View: Recent escalations
CREATE VIEW v_recent_escalations AS
SELECT
  e.id,
  e.tracker_id,
  e.user_id,
  e.action,
  e.status,
  e.triggered_at,
  t.suspicious_url,
  t.platform
FROM escalation_log e
JOIN tracker_dashboard t ON e.tracker_id = t.id
ORDER BY e.triggered_at DESC
LIMIT 100;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger: Auto-update escalation_eligible when 72+ hours have passed
CREATE OR REPLACE FUNCTION update_escalation_eligible()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Sent'
    AND (NOW() - NEW.sent_at) > INTERVAL '72 hours'
    AND NEW.escalation_eligible = FALSE
  THEN
    NEW.escalation_eligible := TRUE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tracker_escalation_check
  BEFORE UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION update_escalation_eligible();

-- Trigger: Auto-add to escalation queue when eligible
CREATE OR REPLACE FUNCTION add_to_escalation_queue()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.escalation_eligible = TRUE
    AND OLD.escalation_eligible = FALSE
    AND NEW.status = 'Sent'
  THEN
    INSERT INTO escalation_queue (tracker_id, user_id, eligible_at)
    VALUES (NEW.id, NEW.user_id, NOW())
    ON CONFLICT (tracker_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_add_escalation_queue
  AFTER UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION add_to_escalation_queue();

-- Trigger: Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tracker_updated_at
  BEFORE UPDATE ON tracker_dashboard
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trg_tracked_content_updated_at
  BEFORE UPDATE ON tracked_content
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE tracker_dashboard IS 'Main table tracking deepfake content across platforms with full lifecycle management';
COMMENT ON COLUMN tracker_dashboard.status IS 'Lifecycle status: Sent → Acknowledged → Under Review → Resolved';
COMMENT ON COLUMN tracker_dashboard.escalation_eligible IS 'TRUE if Sent status AND >72 hours have passed';
COMMENT ON COLUMN tracker_dashboard.similarity_score IS 'How similar to original (0.0 to 1.0, >0.75 = suspicious)';

COMMENT ON TABLE escalation_log IS 'Audit trail for all escalation activities (PHASE 4)';
COMMENT ON TABLE deindex_requests IS 'Tracks Google Search Console de-indexing requests (PHASE 4)';
COMMENT ON TABLE escalation_queue IS 'Queue for background worker to process 72-hour escalations (PHASE 4)';
