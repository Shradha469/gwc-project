"""
Digital Trust & Ownership Suite - Forensic Analysis Engine
Main FastAPI application for deepfake detection and image forensics
"""

from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
from pydantic import BaseModel
from typing import Optional
import os
import tempfile
from datetime import datetime
import json

# Import forensic analysis modules
from models.deepfake_detector import DeepfakeDetector
from utils.preprocessing import ImagePreprocessor
from utils.metrics import AnalysisMetrics

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Digital Trust - Forensic Engine",
    description="AI-powered deepfake detection and forensic analysis",
    version="1.0.0"
)

# Add CORS middleware for cross-origin requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize modules
detector = DeepfakeDetector()
preprocessor = ImagePreprocessor()
metrics = AnalysisMetrics()


# ============================================================================
# DATA MODELS
# ============================================================================

class AnalysisRequest(BaseModel):
    """Request model for forensic analysis"""
    analysis_id: str
    user_id: str
    content_type: str  # "image" or "video"
    metadata: Optional[dict] = None


class AnalysisResponse(BaseModel):
    """Response model for forensic analysis"""
    analysis_id: str
    timestamp: str
    confidence_score: float
    is_deepfake: bool
    deepfake_type: Optional[str]
    model_results: dict
    artifact_analysis: dict
    digital_signature: str
    processing_time_ms: float
    status: str


class HealthCheckResponse(BaseModel):
    """Health check response"""
    status: str
    timestamp: str
    service: str
    models_loaded: bool
    gpu_available: bool


# ============================================================================
# HEALTH CHECK ENDPOINTS
# ============================================================================

@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """
    Health check endpoint
    Returns: Service status and model availability
    """
    return HealthCheckResponse(
        status="healthy",
        timestamp=datetime.utcnow().isoformat(),
        service="forensic-engine",
        models_loaded=detector.models_loaded,
        gpu_available=detector.gpu_available
    )


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "Digital Trust - Forensic Engine",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/health",
            "analyze": "/analyze",
            "analyze_with_reference": "/analyze-with-reference",
            "docs": "/docs"
        }
    }


# ============================================================================
# MAIN ANALYSIS ENDPOINTS
# ============================================================================

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_image(
    file: UploadFile = File(...),
    analysis_id: str = None,
    user_id: str = None,
    background_tasks: BackgroundTasks = None
):
    """
    Analyze a single image for deepfake indicators
    
    Args:
        file: Image file to analyze (JPG, PNG)
        analysis_id: Unique analysis identifier
        user_id: User who submitted the analysis
    
    Returns:
        AnalysisResponse with confidence score and forensic findings
    """
    try:
        # Validate file
        if not file.filename.lower().endswith(('.jpg', '.jpeg', '.png', '.gif')):
            raise HTTPException(
                status_code=400,
                detail="Invalid file format. Supported: JPG, PNG, GIF"
            )
        
        # Read file into memory
        file_content = await file.read()
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(file_content)
            tmp_path = tmp.name
        
        try:
            # Preprocess image
            logger.info(f"Preprocessing image: {analysis_id}")
            processed_image, metadata = preprocessor.preprocess_image(tmp_path)
            
            # Run deepfake detection
            logger.info(f"Running deepfake detection: {analysis_id}")
            start_time = datetime.utcnow()
            analysis_result = detector.analyze_image(processed_image, metadata)
            end_time = datetime.utcnow()
            
            # Calculate processing time
            processing_time = (end_time - start_time).total_seconds() * 1000
            
            # Generate digital signature (mock for now)
            digital_signature = metrics.generate_signature(
                analysis_result,
                analysis_id
            )
            
            # Prepare response
            response = AnalysisResponse(
                analysis_id=analysis_id or "analysis_" + datetime.utcnow().isoformat(),
                timestamp=datetime.utcnow().isoformat(),
                confidence_score=analysis_result["confidence_score"],
                is_deepfake=analysis_result["is_deepfake"],
                deepfake_type=analysis_result.get("deepfake_type"),
                model_results=analysis_result["model_results"],
                artifact_analysis=analysis_result["artifact_analysis"],
                digital_signature=digital_signature,
                processing_time_ms=processing_time,
                status="completed"
            )
            
            logger.info(f"Analysis completed: {analysis_id} - Score: {response.confidence_score}")
            return response
            
        finally:
            # Clean up temporary file
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
    
    except Exception as e:
        logger.error(f"Analysis failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )


@app.post("/analyze-with-reference", response_model=AnalysisResponse)
async def analyze_with_reference(
    suspicious_file: UploadFile = File(...),
    reference_file: UploadFile = File(...),
    analysis_id: str = None,
    user_id: str = None
):
    """
    Compare suspicious image against a reference (authentic) image
    
    This provides "Digital DNA" comparison:
    - Facial consistency between reference and suspicious
    - Lighting and shadow patterns
    - Noise/artifact patterns
    
    Args:
        suspicious_file: Image suspected to be deepfake
        reference_file: Authentic reference image of same person
        analysis_id: Unique analysis identifier
        user_id: User who submitted the analysis
    
    Returns:
        AnalysisResponse with enhanced confidence score based on reference comparison
    """
    try:
        # Validate files
        for file in [suspicious_file, reference_file]:
            if not file.filename.lower().endswith(('.jpg', '.jpeg', '.png', '.gif')):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid file format. Supported: JPG, PNG, GIF"
                )
        
        # Read files
        suspicious_content = await suspicious_file.read()
        reference_content = await reference_file.read()
        
        # Create temporary files
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp_sus:
            tmp_sus.write(suspicious_content)
            suspicious_path = tmp_sus.name
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp_ref:
            tmp_ref.write(reference_content)
            reference_path = tmp_ref.name
        
        try:
            # Preprocess both images
            logger.info(f"Preprocessing images: {analysis_id}")
            suspicious_img, sus_metadata = preprocessor.preprocess_image(suspicious_path)
            reference_img, ref_metadata = preprocessor.preprocess_image(reference_path)
            
            # Run reference-guided analysis
            logger.info(f"Running reference-guided analysis: {analysis_id}")
            start_time = datetime.utcnow()
            analysis_result = detector.analyze_with_reference(
                suspicious_img,
                reference_img,
                sus_metadata,
                ref_metadata
            )
            end_time = datetime.utcnow()
            
            # Calculate processing time
            processing_time = (end_time - start_time).total_seconds() * 1000
            
            # Generate digital signature
            digital_signature = metrics.generate_signature(
                analysis_result,
                analysis_id
            )
            
            # Prepare response
            response = AnalysisResponse(
                analysis_id=analysis_id or "analysis_" + datetime.utcnow().isoformat(),
                timestamp=datetime.utcnow().isoformat(),
                confidence_score=analysis_result["confidence_score"],
                is_deepfake=analysis_result["is_deepfake"],
                deepfake_type=analysis_result.get("deepfake_type"),
                model_results=analysis_result["model_results"],
                artifact_analysis=analysis_result["artifact_analysis"],
                digital_signature=digital_signature,
                processing_time_ms=processing_time,
                status="completed"
            )
            
            logger.info(f"Reference analysis completed: {analysis_id} - Score: {response.confidence_score}")
            return response
            
        finally:
            # Clean up temporary files
            for path in [suspicious_path, reference_path]:
                if os.path.exists(path):
                    os.remove(path)
    
    except Exception as e:
        logger.error(f"Reference analysis failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Reference analysis failed: {str(e)}"
        )


# ============================================================================
# ONE-CLICK REPORT ENDPOINTS
# ============================================================================

@app.post("/report/instagram")
async def submit_to_instagram(
    analysis_id: str,
    content_url: str,
    confidence_score: float,
    report_reason: str = "deepfake_media"
):
    """
    One-Click Report to Instagram
    
    Submits a deepfake detection report to Instagram's moderation API
    
    Args:
        analysis_id: ID of the analysis
        content_url: URL of the suspicious content on Instagram
        confidence_score: Confidence score from detection
        report_reason: Reason for report (deepfake_media, manipulated_media, etc)
    
    Returns:
        Report submission status
    """
    try:
        # Placeholder: Instagram API integration
        logger.info(f"Submitting report to Instagram: {analysis_id}")
        
        # This would normally call Instagram's Report API
        # For now, we return a mock response
        report_result = {
            "platform": "instagram",
            "status": "submitted",
            "reference_id": f"ig_{analysis_id}_{datetime.utcnow().timestamp()}",
            "timestamp": datetime.utcnow().isoformat(),
            "message": "Report submitted to Instagram moderation team",
            "expected_review_time": "24-48 hours"
        }
        
        logger.info(f"Instagram report submitted: {report_result['reference_id']}")
        return report_result
    
    except Exception as e:
        logger.error(f"Instagram report failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to submit to Instagram: {str(e)}"
        )


@app.post("/report/twitter")
async def submit_to_twitter(
    analysis_id: str,
    content_url: str,
    confidence_score: float,
    report_reason: str = "deepfake_media"
):
    """
    One-Click Report to Twitter/X
    
    Submits a deepfake detection report to Twitter's API v2
    
    Args:
        analysis_id: ID of the analysis
        content_url: URL of the suspicious content on Twitter
        confidence_score: Confidence score from detection
        report_reason: Reason for report (deepfake_media, manipulated_media, etc)
    
    Returns:
        Report submission status
    """
    try:
        # Placeholder: Twitter/X API v2 integration
        logger.info(f"Submitting report to Twitter/X: {analysis_id}")
        
        # This would normally call Twitter API v2 /tweets/:id/report endpoint
        # For now, we return a mock response
        report_result = {
            "platform": "twitter",
            "status": "submitted",
            "reference_id": f"tw_{analysis_id}_{datetime.utcnow().timestamp()}",
            "timestamp": datetime.utcnow().isoformat(),
            "message": "Report submitted to Twitter moderation team",
            "expected_review_time": "24 hours"
        }
        
        logger.info(f"Twitter report submitted: {report_result['reference_id']}")
        return report_result
    
    except Exception as e:
        logger.error(f"Twitter report failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to submit to Twitter: {str(e)}"
        )


# ============================================================================
# UTILITY ENDPOINTS
# ============================================================================

@app.get("/models/info")
async def get_models_info():
    """
    Get information about loaded deepfake detection models
    """
    return {
        "models": detector.get_models_info(),
        "ensemble_enabled": True,
        "consensus_enabled": True,
        "timestamp": datetime.utcnow().isoformat()
    }


if __name__ == "__main__":
    import uvicorn
    
    # Run with: uvicorn app:app --host 0.0.0.0 --port 5000 --reload
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        reload=os.getenv("FLASK_ENV") == "development"
    )
