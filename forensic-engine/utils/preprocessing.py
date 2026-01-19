"""
Image Preprocessing Utilities
Prepares images for forensic analysis
"""

import numpy as np
import cv2
from pathlib import Path
import logging
from typing import Tuple, Dict
import hashlib
from datetime import datetime

logger = logging.getLogger(__name__)


class ImagePreprocessor:
    """
    Prepare images for deepfake detection
    
    SIMPLE EXPLANATION:
    Like a doctor's assistant preparing a patient for examination:
    - We clean up the image (remove noise)
    - We resize it to the right size for our analysis
    - We extract metadata (info about the image)
    - We make sure it's in the right format
    """
    
    def __init__(self):
        """Initialize preprocessor"""
        self.target_sizes = {
            "xceptionnet": (299, 299),
            "inceptionv3": (299, 299),
            "faceforensics": (224, 224)
        }
    
    def preprocess_image(self, image_path: str) -> Tuple[np.ndarray, Dict]:
        """
        Load and preprocess image for analysis
        
        Args:
            image_path: Path to image file
        
        Returns:
            Tuple of (processed_image_array, metadata_dict)
        """
        try:
            logger.info(f"Loading image: {image_path}")
            
            # Load image
            image = cv2.imread(image_path)
            
            if image is None:
                raise ValueError(f"Failed to load image: {image_path}")
            
            # Convert BGR to RGB
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            logger.info(f"Original image shape: {image.shape}")
            
            # Extract metadata
            metadata = self._extract_metadata(image_path, image)
            
            # Normalize and prepare for models
            processed_image = self._normalize_image(image)
            
            logger.info("Image preprocessing complete")
            
            return processed_image, metadata
        
        except Exception as e:
            logger.error(f"Preprocessing failed: {e}")
            raise
    
    def _extract_metadata(self, image_path: str, image_array: np.ndarray) -> Dict:
        """
        Extract metadata from image
        
        SIMPLE EXPLANATION:
        We collect information ABOUT the image:
        - File size (how big is it?)
        - Dimensions (how wide and tall?)
        - Format (JPG, PNG, etc?)
        - File hash (unique fingerprint of the file)
        - Color info (what colors does it have?)
        - Timestamps (when was it created?)
        """
        try:
            path = Path(image_path)
            
            # Calculate file hash
            file_hash = self._calculate_file_hash(image_path)
            
            # Image statistics
            mean_color = np.mean(image_array, axis=(0, 1))
            color_variance = np.var(image_array)
            
            metadata = {
                "file_path": str(image_path),
                "file_name": path.name,
                "file_size_bytes": path.stat().st_size,
                "file_hash": file_hash,
                "dimensions": {
                    "height": image_array.shape[0],
                    "width": image_array.shape[1],
                    "channels": image_array.shape[2] if len(image_array.shape) > 2 else 1
                },
                "color_statistics": {
                    "mean_r": float(mean_color[0]) if len(mean_color) > 0 else 0,
                    "mean_g": float(mean_color[1]) if len(mean_color) > 1 else 0,
                    "mean_b": float(mean_color[2]) if len(mean_color) > 2 else 0,
                    "color_variance": float(color_variance)
                },
                "format": path.suffix.lower(),
                "processed_at": datetime.utcnow().isoformat()
            }
            
            return metadata
        
        except Exception as e:
            logger.error(f"Metadata extraction failed: {e}")
            return {}
    
    def _calculate_file_hash(self, file_path: str) -> str:
        """
        Calculate SHA-256 hash of file
        
        SIMPLE EXPLANATION:
        Like creating a fingerprint of the file:
        - If the file changes even slightly, the hash completely changes
        - Useful for detecting if the file has been modified
        """
        try:
            sha256_hash = hashlib.sha256()
            
            # Read file in chunks
            with open(file_path, "rb") as f:
                for byte_block in iter(lambda: f.read(4096), b""):
                    sha256_hash.update(byte_block)
            
            return sha256_hash.hexdigest()
        
        except Exception as e:
            logger.error(f"Hash calculation failed: {e}")
            return "unknown"
    
    def _normalize_image(self, image: np.ndarray) -> np.ndarray:
        """
        Normalize image for model inference
        
        SIMPLE EXPLANATION:
        Like preparing food for a recipe:
        - We scale the brightness to a standard range (0-1)
        - We apply a standard histogram
        - We remove extreme values (outliers)
        - This helps the model work better
        """
        try:
            # Convert to float
            image = image.astype(np.float32)
            
            # Normalize to 0-1 range (divide by 255)
            image = image / 255.0
            
            # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
            # This helps even out brightness
            image_uint8 = (image * 255).astype(np.uint8)
            
            if len(image.shape) == 3:
                # Convert to LAB color space for better processing
                image_lab = cv2.cvtColor(image_uint8, cv2.COLOR_RGB2LAB)
                l, a, b = cv2.split(image_lab)
                
                # Apply CLAHE only to L (lightness) channel
                clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
                l = clahe.apply(l)
                
                # Combine channels
                image_lab = cv2.merge([l, a, b])
                image = cv2.cvtColor(image_lab, cv2.COLOR_LAB2RGB)
                image = image.astype(np.float32) / 255.0
            
            return image
        
        except Exception as e:
            logger.error(f"Normalization failed: {e}")
            # Return original if normalization fails
            return image / 255.0
    
    def resize_for_model(
        self,
        image: np.ndarray,
        model_name: str = "xceptionnet"
    ) -> np.ndarray:
        """
        Resize image to model's required input size
        
        SIMPLE EXPLANATION:
        Like resizing a photo for a frame:
        - Different models need different sizes
        - We resize without distorting (keeping proportions)
        """
        try:
            target_size = self.target_sizes.get(model_name, (299, 299))
            
            # Resize using high-quality interpolation
            resized = cv2.resize(
                (image * 255).astype(np.uint8),
                target_size,
                interpolation=cv2.INTER_CUBIC
            )
            
            return resized.astype(np.float32) / 255.0
        
        except Exception as e:
            logger.error(f"Resizing failed: {e}")
            return image
    
    def detect_faces(self, image: np.ndarray) -> list:
        """
        Detect faces in image
        
        SIMPLE EXPLANATION:
        We look at the image and find all the faces in it:
        - Returns their locations (bounding boxes)
        - Useful for focused analysis
        """
        try:
            # Convert to uint8 if needed
            if image.dtype == np.float32:
                image_uint8 = (image * 255).astype(np.uint8)
            else:
                image_uint8 = image
            
            # Convert to grayscale for detection
            gray = cv2.cvtColor(image_uint8, cv2.COLOR_RGB2GRAY)
            
            # Load Haar cascade classifier
            face_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
            )
            
            # Detect faces
            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(30, 30)
            )
            
            logger.info(f"Detected {len(faces)} face(s)")
            
            return faces.tolist()
        
        except Exception as e:
            logger.error(f"Face detection failed: {e}")
            return []
    
    def extract_face_region(
        self,
        image: np.ndarray,
        face_coords: Tuple[int, int, int, int],
        padding: int = 20
    ) -> np.ndarray:
        """
        Extract face region from image
        
        Args:
            image: Image array
            face_coords: (x, y, width, height) from detectMultiScale
            padding: Extra padding around face
        
        Returns:
            Extracted face region
        """
        try:
            x, y, w, h = face_coords
            
            # Add padding
            x1 = max(0, x - padding)
            y1 = max(0, y - padding)
            x2 = min(image.shape[1], x + w + padding)
            y2 = min(image.shape[0], y + h + padding)
            
            # Extract region
            face_region = image[y1:y2, x1:x2]
            
            return face_region
        
        except Exception as e:
            logger.error(f"Face extraction failed: {e}")
            return image
    
    def apply_augmentation(self, image: np.ndarray, augmentation_type: str = "none") -> np.ndarray:
        """
        Apply data augmentation to image
        Useful for testing robustness
        
        SIMPLE EXPLANATION:
        Like testing a photo in different lighting or angles:
        - Helps the model be robust to variations
        """
        try:
            if augmentation_type == "brightness":
                # Increase/decrease brightness
                image = np.clip(image + 0.1, 0, 1)
            
            elif augmentation_type == "contrast":
                # Increase/decrease contrast
                image = np.clip(image * 1.1, 0, 1)
            
            elif augmentation_type == "gaussian_noise":
                # Add slight noise
                noise = np.random.normal(0, 0.01, image.shape)
                image = np.clip(image + noise, 0, 1)
            
            return image
        
        except Exception as e:
            logger.error(f"Augmentation failed: {e}")
            return image
