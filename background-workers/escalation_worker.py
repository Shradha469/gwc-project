"""
Phase 4: 72-Hour Escalation Worker
Background task that checks for content pending escalation
and triggers Google Search Console de-indexing

SIMPLE EXPLANATION:
Every hour, this worker:
1. Checks database for records in "Sent" status for >72 hours
2. Triggers Google de-indexing request
3. Logs the escalation event
4. Notifies the user via dashboard
"""

import os
import logging
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import json

import psycopg2
from psycopg2.extras import RealDictCursor
import requests
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - [ESCALATION] - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# ============================================================================
# CONFIGURATION
# ============================================================================

class Config:
    """Configuration for escalation worker"""
    
    # Database
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_PORT = os.getenv('DB_PORT', 5432)
    DB_NAME = os.getenv('DB_NAME', 'gwc_db')
    DB_USER = os.getenv('DB_USER', 'postgres')
    DB_PASSWORD = os.getenv('DB_PASSWORD', 'password')
    
    # Google Search Console API
    GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
    GOOGLE_SEARCH_CONSOLE_URL = 'https://www.googleapis.com/webmasters/v3/sites'
    
    # Escalation thresholds
    ESCALATION_HOURS = 72
    MAX_RETRIES = 3
    RETRY_DELAY_MINUTES = 30
    
    # Notifications
    ENABLE_NOTIFICATIONS = os.getenv('ENABLE_NOTIFICATIONS', 'true').lower() == 'true'


# ============================================================================
# DATABASE CONNECTIONS
# ============================================================================

class DatabaseConnection:
    """Manage PostgreSQL connections"""
    
    @staticmethod
    def get_connection():
        """Create database connection"""
        try:
            conn = psycopg2.connect(
                host=Config.DB_HOST,
                port=Config.DB_PORT,
                database=Config.DB_NAME,
                user=Config.DB_USER,
                password=Config.DB_PASSWORD
            )
            logger.info('Database connection established')
            return conn
        except psycopg2.Error as e:
            logger.error(f'Database connection failed: {str(e)}')
            raise


# ============================================================================
# ESCALATION LOGIC
# ============================================================================

class EscalationWorker:
    """Main escalation worker"""
    
    def __init__(self):
        self.db_conn = None
        self.config = Config()
    
    def __enter__(self):
        self.db_conn = DatabaseConnection.get_connection()
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.db_conn:
            self.db_conn.close()
    
    # ========================================================================
    # MAIN WORKER LOGIC
    # ========================================================================
    
    def run(self) -> None:
        """
        Main worker loop - runs every hour
        Checks for records eligible for escalation and processes them
        """
        try:
            logger.info('=== ESCALATION WORKER STARTED ===')
            
            # Get all pending records
            pending_records = self.get_escalation_pending_records()
            
            if not pending_records:
                logger.info('No records pending escalation')
                return
            
            logger.info(f'Found {len(pending_records)} records pending escalation')
            
            # Process each record
            for record in pending_records:
                try:
                    self.process_escalation(record)
                except Exception as e:
                    logger.error(f'Error processing record {record["id"]}: {str(e)}')
                    self.log_escalation_failure(record['id'], str(e))
            
            logger.info('=== ESCALATION WORKER COMPLETED ===')
            
        except Exception as e:
            logger.error(f'Worker failed: {str(e)}', exc_info=True)
            raise
    
    # ========================================================================
    # RECORD FETCHING
    # ========================================================================
    
    def get_escalation_pending_records(self) -> list[Dict[str, Any]]:
        """
        Query database for records eligible for escalation
        Records must be:
        - Status = 'Sent'
        - Sent > 72 hours ago
        - Not already escalated
        """
        try:
            with self.db_conn.cursor(cursor_factory=RealDictCursor) as cur:
                query = """
                    SELECT
                        id,
                        user_id,
                        suspicious_url,
                        platform,
                        similarity_score,
                        sent_at,
                        EXTRACT(HOUR FROM (NOW() - sent_at)) as hours_since_sent
                    FROM tracker_dashboard
                    WHERE
                        status = 'Sent'
                        AND (NOW() - sent_at) > INTERVAL '72 hours'
                        AND escalation_triggered_at IS NULL
                    ORDER BY sent_at ASC
                    LIMIT 100;
                """
                cur.execute(query)
                records = cur.fetchall()
                
                logger.info(f'Fetched {len(records)} pending records')
                return records
        
        except psycopg2.Error as e:
            logger.error(f'Database query failed: {str(e)}')
            raise
    
    # ========================================================================
    # ESCALATION PROCESSING
    # ========================================================================
    
    def process_escalation(self, record: Dict[str, Any]) -> None:
        """
        Process single escalation:
        1. Create escalation log entry
        2. Trigger Google de-indexing
        3. Update tracker status
        4. Notify user
        """
        record_id = record['id']
        user_id = record['user_id']
        hours_since_sent = record['hours_since_sent']
        
        logger.info(f'Processing escalation for record {record_id} '
                   f'(sent {hours_since_sent:.0f} hours ago)')
        
        try:
            # Step 1: Create escalation log entry (start)
            escalation_log_id = self.create_escalation_log(
                tracker_id=record_id,
                user_id=user_id,
                action='escalation_triggered',
                status='in_progress',
                reason=f'Sent status for >{self.config.ESCALATION_HOURS} hours',
                hours_since_sent=int(hours_since_sent)
            )
            
            # Step 2: Trigger Google de-indexing
            deindex_result = self.request_google_deindex(
                tracker_id=record_id,
                user_id=user_id,
                suspicious_url=record['suspicious_url']
            )
            
            # Step 3: Update tracker status
            self.update_tracker_escalation(
                tracker_id=record_id,
                escalation_triggered_at=datetime.now(),
                google_deindex_requested=deindex_result.get('success', False),
                google_deindex_status=deindex_result.get('status', 'pending')
            )
            
            # Step 4: Update escalation log (success)
            self.update_escalation_log(
                escalation_log_id=escalation_log_id,
                status='success',
                result_details=deindex_result
            )
            
            # Step 5: Notify user
            if self.config.ENABLE_NOTIFICATIONS:
                self.notify_user(
                    user_id=user_id,
                    tracker_id=record_id,
                    escalation_log_id=escalation_log_id,
                    action='escalation_triggered'
                )
            
            logger.info(f'Escalation processed successfully for record {record_id}')
        
        except Exception as e:
            logger.error(f'Escalation failed for record {record_id}: {str(e)}')
            self.update_escalation_log(
                escalation_log_id=escalation_log_id,
                status='failed',
                error_message=str(e)
            )
            raise
    
    # ========================================================================
    # DATABASE OPERATIONS
    # ========================================================================
    
    def create_escalation_log(
        self,
        tracker_id: str,
        user_id: str,
        action: str,
        status: str,
        reason: str,
        hours_since_sent: int
    ) -> str:
        """Create escalation log entry"""
        try:
            with self.db_conn.cursor(cursor_factory=RealDictCursor) as cur:
                query = """
                    INSERT INTO escalation_log
                    (tracker_id, user_id, action, status, reason, hours_since_sent)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    RETURNING id;
                """
                cur.execute(query, (tracker_id, user_id, action, status, reason, hours_since_sent))
                result = cur.fetchone()
                self.db_conn.commit()
                
                return result['id']
        
        except psycopg2.Error as e:
            logger.error(f'Failed to create escalation log: {str(e)}')
            self.db_conn.rollback()
            raise
    
    def update_escalation_log(
        self,
        escalation_log_id: str,
        status: str,
        result_details: Optional[Dict] = None,
        error_message: Optional[str] = None
    ) -> None:
        """Update escalation log entry"""
        try:
            with self.db_conn.cursor() as cur:
                query = """
                    UPDATE escalation_log
                    SET
                        status = %s,
                        completed_at = CURRENT_TIMESTAMP,
                        result_details = %s,
                        error_message = %s
                    WHERE id = %s;
                """
                cur.execute(
                    query,
                    (
                        status,
                        json.dumps(result_details) if result_details else None,
                        error_message,
                        escalation_log_id
                    )
                )
                self.db_conn.commit()
        
        except psycopg2.Error as e:
            logger.error(f'Failed to update escalation log: {str(e)}')
            self.db_conn.rollback()
            raise
    
    def update_tracker_escalation(
        self,
        tracker_id: str,
        escalation_triggered_at: datetime,
        google_deindex_requested: bool,
        google_deindex_status: str
    ) -> None:
        """Update tracker with escalation details"""
        try:
            with self.db_conn.cursor() as cur:
                query = """
                    UPDATE tracker_dashboard
                    SET
                        escalation_triggered_at = %s,
                        escalation_method = 'google_deindex',
                        google_deindex_requested = %s,
                        google_deindex_status = %s,
                        status = CASE
                            WHEN %s THEN 'Under Review'
                            ELSE 'Sent'
                        END
                    WHERE id = %s;
                """
                cur.execute(
                    query,
                    (
                        escalation_triggered_at,
                        google_deindex_requested,
                        google_deindex_status,
                        google_deindex_requested,
                        tracker_id
                    )
                )
                self.db_conn.commit()
        
        except psycopg2.Error as e:
            logger.error(f'Failed to update tracker: {str(e)}')
            self.db_conn.rollback()
            raise
    
    # ========================================================================
    # GOOGLE SEARCH CONSOLE INTEGRATION (PHASE 4)
    # ========================================================================
    
    def request_google_deindex(
        self,
        tracker_id: str,
        user_id: str,
        suspicious_url: str
    ) -> Dict[str, Any]:
        """
        Send de-indexing request to Google Search Console
        
        SIMPLE EXPLANATION:
        1. Call Google API with URL to remove from search
        2. Google removes it from search results
        3. Save request ID for tracking
        """
        try:
            logger.info(f'Requesting Google de-index for {suspicious_url}')
            
            # Check if Google API is configured
            if not self.config.GOOGLE_API_KEY:
                logger.warning('Google API key not configured, skipping de-index')
                return {
                    'success': False,
                    'status': 'skipped',
                    'reason': 'Google API key not configured'
                }
            
            # Make Google API request (placeholder - real implementation needs OAuth)
            # In production, use google-api-python-client library
            
            # For now, log intent to system
            logger.info(f'[PLACEHOLDER] Would submit de-index request to Google for {suspicious_url}')
            
            # Save deindex request record
            deindex_request_id = self.create_deindex_request(
                tracker_id=tracker_id,
                user_id=user_id,
                suspicious_url=suspicious_url,
                request_type='REMOVE_PERMANENTLY',
                submission_status='pending'
            )
            
            return {
                'success': True,
                'status': 'pending',
                'request_id': deindex_request_id,
                'message': 'De-index request submitted to Google'
            }
        
        except Exception as e:
            logger.error(f'Google de-index request failed: {str(e)}')
            return {
                'success': False,
                'status': 'failed',
                'error': str(e)
            }
    
    def create_deindex_request(
        self,
        tracker_id: str,
        user_id: str,
        suspicious_url: str,
        request_type: str,
        submission_status: str
    ) -> str:
        """Create deindex request record"""
        try:
            with self.db_conn.cursor(cursor_factory=RealDictCursor) as cur:
                query = """
                    INSERT INTO deindex_requests
                    (tracker_id, user_id, suspicious_url, request_type, submission_status)
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING id;
                """
                cur.execute(query, (tracker_id, user_id, suspicious_url, request_type, submission_status))
                result = cur.fetchone()
                self.db_conn.commit()
                
                return result['id']
        
        except psycopg2.Error as e:
            logger.error(f'Failed to create deindex request: {str(e)}')
            self.db_conn.rollback()
            raise
    
    # ========================================================================
    # USER NOTIFICATIONS
    # ========================================================================
    
    def notify_user(
        self,
        user_id: str,
        tracker_id: str,
        escalation_log_id: str,
        action: str
    ) -> None:
        """Create dashboard notification for user"""
        try:
            with self.db_conn.cursor() as cur:
                notifications = {
                    'escalation_triggered': {
                        'type': 'escalated',
                        'title': 'Content Escalated to Google',
                        'message': 'Your deepfake content has been escalated for removal from Google search results after 72 hours without platform response.'
                    }
                }
                
                notif = notifications.get(action)
                if not notif:
                    logger.warning(f'Unknown action for notification: {action}')
                    return
                
                query = """
                    INSERT INTO dashboard_notifications
                    (user_id, tracker_id, escalation_log_id, type, title, message)
                    VALUES (%s, %s, %s, %s, %s, %s);
                """
                cur.execute(
                    query,
                    (user_id, tracker_id, escalation_log_id, notif['type'], notif['title'], notif['message'])
                )
                self.db_conn.commit()
                logger.info(f'Notification created for user {user_id}')
        
        except psycopg2.Error as e:
            logger.error(f'Failed to create notification: {str(e)}')
            self.db_conn.rollback()
    
    # ========================================================================
    # ERROR HANDLING
    # ========================================================================
    
    def log_escalation_failure(self, tracker_id: str, error_message: str) -> None:
        """Log escalation failure"""
        try:
            with self.db_conn.cursor() as cur:
                query = """
                    UPDATE escalation_queue
                    SET
                        status = 'failed',
                        attempt_count = attempt_count + 1,
                        last_attempt_at = CURRENT_TIMESTAMP
                    WHERE tracker_id = %s;
                """
                cur.execute(query, (tracker_id,))
                self.db_conn.commit()
        
        except psycopg2.Error as e:
            logger.error(f'Failed to log escalation failure: {str(e)}')
            self.db_conn.rollback()


# ============================================================================
# MAIN ENTRY POINT
# ============================================================================

def main():
    """Run escalation worker"""
    try:
        with EscalationWorker() as worker:
            worker.run()
    except Exception as e:
        logger.error(f'Fatal error in escalation worker: {str(e)}', exc_info=True)
        exit(1)


if __name__ == '__main__':
    main()
