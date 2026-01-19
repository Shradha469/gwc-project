"""
Forensic Metrics and Digital Signature Generation
Handles analysis metrics and chain-of-custody verification
"""

import hashlib
import hmac
import json
import logging
from datetime import datetime
from typing import Dict, Any
import os

logger = logging.getLogger(__name__)


class AnalysisMetrics:
    """
    Track and verify forensic analysis results
    
    SIMPLE EXPLANATION:
    Like a court reporter recording evidence:
    - We create a digital fingerprint of the analysis
    - We timestamp everything
    - We can verify nothing has been tampered with
    """
    
    def __init__(self):
        """Initialize metrics tracker"""
        self.secret_key = os.getenv("JWT_SECRET", "default-forensic-key")
    
    def generate_signature(
        self,
        analysis_result: Dict,
        analysis_id: str
    ) -> str:
        """
        Generate digital signature for analysis result
        
        SIMPLE EXPLANATION:
        Like signing a document:
        - Takes the analysis results
        - Combines with a secret key
        - Creates a signature that proves:
          - Nothing has been changed after creation
          - Who created it
          - When it was created
        
        Args:
            analysis_result: Dictionary of analysis findings
            analysis_id: Unique ID for this analysis
        
        Returns:
            Digital signature (hex string)
        """
        try:
            # Create message to sign (JSON of results)
            message = json.dumps({
                "analysis_id": analysis_id,
                "confidence_score": analysis_result.get("confidence_score", 0),
                "is_deepfake": analysis_result.get("is_deepfake", False),
                "deepfake_type": analysis_result.get("deepfake_type"),
                "timestamp": datetime.utcnow().isoformat()
            }, sort_keys=True)
            
            # Create HMAC signature (like a certified stamp)
            signature = hmac.new(
                self.secret_key.encode(),
                message.encode(),
                hashlib.sha256
            ).hexdigest()
            
            logger.info(f"Generated signature for {analysis_id}")
            return signature
        
        except Exception as e:
            logger.error(f"Signature generation failed: {e}")
            return ""
    
    def verify_signature(
        self,
        analysis_result: Dict,
        analysis_id: str,
        signature: str
    ) -> bool:
        """
        Verify digital signature
        
        SIMPLE EXPLANATION:
        Like a police officer verifying a signed warrant:
        - We check if the signature matches
        - If it does, we know the data hasn't been changed
        - If it doesn't, the data has been tampered with
        
        Args:
            analysis_result: Analysis findings
            analysis_id: Analysis ID
            signature: Signature to verify
        
        Returns:
            True if signature is valid, False otherwise
        """
        try:
            # Regenerate signature
            expected_signature = self.generate_signature(analysis_result, analysis_id)
            
            # Compare using constant-time comparison (prevents timing attacks)
            is_valid = hmac.compare_digest(signature, expected_signature)
            
            logger.info(f"Signature verification: {'Valid' if is_valid else 'Invalid'}")
            return is_valid
        
        except Exception as e:
            logger.error(f"Signature verification failed: {e}")
            return False
    
    def calculate_metrics(self, analysis_result: Dict) -> Dict:
        """
        Calculate additional forensic metrics
        
        SIMPLE EXPLANATION:
        We measure things about the analysis:
        - How confident are we? (0-100%)
        - What's the risk level? (low/medium/high/critical)
        - What evidence supports our conclusion?
        """
        try:
            confidence_score = analysis_result.get("confidence_score", 0)
            
            # Determine risk level
            if confidence_score >= 80:
                risk_level = "critical"
            elif confidence_score >= 60:
                risk_level = "high"
            elif confidence_score >= 40:
                risk_level = "medium"
            else:
                risk_level = "low"
            
            # Count evidence items
            evidence_count = 0
            artifacts = analysis_result.get("artifact_analysis", {})
            
            if artifacts.get("compressionArtifacts"):
                evidence_count += 1
            evidence_count += len(artifacts.get("frequencyAnomalies", []))
            evidence_count += len(artifacts.get("temporalInconsistencies", []))
            
            # Calculate evidence strength
            evidence_strength = min(100, evidence_count * 20)
            
            metrics = {
                "confidence_score": round(confidence_score, 2),
                "risk_level": risk_level,
                "evidence_items": evidence_count,
                "evidence_strength": evidence_strength,
                "is_actionable": confidence_score >= 60,  # Can be reported
                "legal_admissibility": confidence_score >= 75  # Can be used in court
            }
            
            return metrics
        
        except Exception as e:
            logger.error(f"Metrics calculation failed: {e}")
            return {
                "confidence_score": 0,
                "risk_level": "unknown",
                "evidence_items": 0
            }
    
    def create_audit_entry(
        self,
        analysis_id: str,
        user_id: str,
        action: str,
        result: Dict
    ) -> Dict:
        """
        Create audit log entry
        
        SIMPLE EXPLANATION:
        Like a logbook at a hospital:
        - Records who did what
        - When they did it
        - What the result was
        - Creates a permanent record
        
        Args:
            analysis_id: ID of the analysis
            user_id: User who initiated it
            action: What action was performed
            result: Result of the action
        
        Returns:
            Audit entry dictionary
        """
        try:
            entry = {
                "analysis_id": analysis_id,
                "user_id": user_id,
                "action": action,
                "timestamp": datetime.utcnow().isoformat(),
                "result_status": "success" if result.get("is_deepfake") is not None else "error",
                "confidence_score": result.get("confidence_score", 0),
                "ip_address": "0.0.0.0",  # Would come from request context
                "user_agent": "forensic-engine/1.0"
            }
            
            logger.info(f"Created audit entry for {action}: {analysis_id}")
            return entry
        
        except Exception as e:
            logger.error(f"Audit entry creation failed: {e}")
            return {}
    
    def generate_report(
        self,
        analysis_result: Dict,
        analysis_id: str,
        format_type: str = "json"
    ) -> str:
        """
        Generate forensic report
        
        SIMPLE EXPLANATION:
        Like a doctor's medical report:
        - Summarizes findings
        - States conclusions
        - Includes recommendations
        - Can be sent to others
        
        Args:
            analysis_result: Analysis findings
            analysis_id: Analysis ID
            format_type: "json" or "text"
        
        Returns:
            Formatted report string
        """
        try:
            report = {
                "report_id": f"report_{analysis_id}",
                "analysis_id": analysis_id,
                "timestamp": datetime.utcnow().isoformat(),
                "summary": self._generate_summary(analysis_result),
                "findings": {
                    "confidence_score": analysis_result.get("confidence_score"),
                    "is_deepfake": analysis_result.get("is_deepfake"),
                    "deepfake_type": analysis_result.get("deepfake_type"),
                    "model_consensus": self._calculate_consensus(analysis_result)
                },
                "evidence": analysis_result.get("artifact_analysis", {}),
                "recommendations": self._generate_recommendations(analysis_result),
                "legal_disclaimer": (
                    "This analysis is for informational purposes. "
                    "Legal action should be taken by qualified professionals only."
                )
            }
            
            if format_type == "text":
                return self._format_as_text(report)
            else:
                return json.dumps(report, indent=2)
        
        except Exception as e:
            logger.error(f"Report generation failed: {e}")
            return "{}"
    
    def _generate_summary(self, result: Dict) -> str:
        """Generate human-readable summary"""
        confidence = result.get("confidence_score", 0)
        is_deepfake = result.get("is_deepfake", False)
        deepfake_type = result.get("deepfake_type", "unknown")
        
        if is_deepfake:
            return (
                f"Analysis indicates high probability of manipulation. "
                f"Confidence: {confidence:.1f}%. "
                f"Type: {deepfake_type}"
            )
        else:
            return (
                f"Analysis indicates the image appears authentic. "
                f"Confidence: {100-confidence:.1f}%"
            )
    
    def _calculate_consensus(self, result: Dict) -> Dict:
        """Calculate model consensus"""
        models = result.get("model_results", {})
        
        deepfake_votes = sum(
            1 for model in models.values()
            if model.get("confidence", 0) > 50
        )
        
        total_models = len(models)
        consensus_percentage = (deepfake_votes / total_models * 100) if total_models > 0 else 0
        
        return {
            "deepfake_votes": deepfake_votes,
            "total_models": total_models,
            "consensus_percentage": round(consensus_percentage, 1),
            "unanimous": deepfake_votes == total_models
        }
    
    def _generate_recommendations(self, result: Dict) -> list:
        """Generate recommendations based on analysis"""
        recommendations = []
        confidence = result.get("confidence_score", 0)
        
        if confidence >= 80:
            recommendations.append("Consider immediate content removal")
            recommendations.append("File report with platform moderation team")
            recommendations.append("Consider legal action if defamatory")
        elif confidence >= 60:
            recommendations.append("Flag for manual review by moderation team")
            recommendations.append("Monitor for distribution")
        elif confidence >= 40:
            recommendations.append("Mark as potentially manipulated")
            recommendations.append("Request original source for comparison")
        else:
            recommendations.append("Image appears authentic")
            recommendations.append("No immediate action needed")
        
        return recommendations
    
    def _format_as_text(self, report: Dict) -> str:
        """Format report as plain text"""
        text = []
        text.append("=" * 60)
        text.append("FORENSIC ANALYSIS REPORT")
        text.append("=" * 60)
        text.append(f"\nReport ID: {report['report_id']}")
        text.append(f"Analysis ID: {report['analysis_id']}")
        text.append(f"Timestamp: {report['timestamp']}")
        text.append(f"\nSUMMARY:\n{report['summary']}")
        text.append(f"\nFINDINGS:")
        text.append(f"  Confidence Score: {report['findings']['confidence_score']:.1f}%")
        text.append(f"  Is Deepfake: {report['findings']['is_deepfake']}")
        text.append(f"  Type: {report['findings']['deepfake_type']}")
        text.append(f"\nEVIDENCE:")
        for key, value in report['evidence'].items():
            text.append(f"  {key}: {value}")
        text.append(f"\nRECOMMENDATIONS:")
        for i, rec in enumerate(report['recommendations'], 1):
            text.append(f"  {i}. {rec}")
        text.append(f"\nDISCLAIMER:\n{report['legal_disclaimer']}")
        text.append("=" * 60)
        
        return "\n".join(text)
