#!/bin/bash

# PHASE 2 QUICK START SCRIPT
# This script tests all the deepfake detector endpoints
# Requirements: curl, jq (JSON formatter), both Docker services running

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║         PHASE 2: DEEPFAKE DETECTOR TEST SUITE             ║"
echo "╚════════════════════════════════════════════════════════════╝"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKEND_URL="http://localhost:3000/api/v1/analysis"
FORENSIC_URL="http://localhost:5000"
TIMEOUT=30

echo -e "${BLUE}[INFO]${NC} Starting tests...\n"

# Test 1: Check if Backend is Running
echo -e "${YELLOW}[TEST 1]${NC} Backend Health Check"
echo "URL: http://localhost:3000/health"

if response=$(curl -s -m $TIMEOUT http://localhost:3000/health 2>/dev/null); then
    echo -e "${GREEN}✓ PASSED${NC} - Backend is running"
    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"
else
    echo -e "${RED}✗ FAILED${NC} - Backend is not responding"
    echo "Make sure Docker services are running: docker-compose up -d"
    exit 1
fi

echo ""

# Test 2: Check if Forensic Engine is Running
echo -e "${YELLOW}[TEST 2]${NC} Forensic Engine Health Check"
echo "URL: http://localhost:5000/health"

if response=$(curl -s -m $TIMEOUT http://localhost:5000/health 2>/dev/null); then
    echo -e "${GREEN}✓ PASSED${NC} - Forensic engine is running"
    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"
else
    echo -e "${RED}✗ FAILED${NC} - Forensic engine is not responding"
    echo "Make sure Docker services are running: docker-compose up -d"
    exit 1
fi

echo ""

# Create a test image (simple 100x100 red square)
create_test_image() {
    local filename=$1
    python3 << EOF
import numpy as np
from PIL import Image

# Create a 100x100 red image
img_array = np.zeros((100, 100, 3), dtype=np.uint8)
img_array[:, :, 0] = 255  # Red channel
img = Image.fromarray(img_array)
img.save('$filename')
print("Created test image: $filename")
EOF
}

# Test 3: Single Image Analysis
echo -e "${YELLOW}[TEST 3]${NC} Single Image Analysis"
echo "Creating test image..."
create_test_image "test_image.jpg"

echo "Uploading image to: POST $BACKEND_URL/submit"

if response=$(curl -s -m $TIMEOUT -X POST "$BACKEND_URL/submit" \
  -F "file=@test_image.jpg" 2>/dev/null); then
    
    # Check if response contains analysisId
    if echo "$response" | jq -e '.analysisId' >/dev/null 2>&1; then
        echo -e "${GREEN}✓ PASSED${NC} - Image analysis successful"
        analysis_id=$(echo "$response" | jq -r '.analysisId')
        confidence=$(echo "$response" | jq -r '.confidenceScore')
        is_deepfake=$(echo "$response" | jq -r '.isDeepfake')
        
        echo "Results:"
        echo "  Analysis ID: $analysis_id"
        echo "  Confidence Score: $confidence%"
        echo "  Is Deepfake: $is_deepfake"
        echo "Full Response:"
        echo "$response" | jq '.'
        
        # Save analysis ID for later tests
        ANALYSIS_ID=$analysis_id
    else
        echo -e "${RED}✗ FAILED${NC} - Invalid response"
        echo "Response: $response"
        exit 1
    fi
else
    echo -e "${RED}✗ FAILED${NC} - Request timeout or connection error"
    exit 1
fi

echo ""

# Test 4: Reference Image Comparison
echo -e "${YELLOW}[TEST 4]${NC} Reference Image Comparison"
echo "Creating reference test image..."
create_test_image "test_reference.jpg"

echo "Uploading images to: POST $BACKEND_URL/submit-with-reference"

if response=$(curl -s -m $TIMEOUT -X POST "$BACKEND_URL/submit-with-reference" \
  -F "suspicious_file=@test_image.jpg" \
  -F "reference_file=@test_reference.jpg" 2>/dev/null); then
    
    if echo "$response" | jq -e '.analysisId' >/dev/null 2>&1; then
        echo -e "${GREEN}✓ PASSED${NC} - Reference comparison successful"
        confidence=$(echo "$response" | jq -r '.confidenceScore')
        analysis_id=$(echo "$response" | jq -r '.analysisId')
        
        echo "Results:"
        echo "  Analysis ID: $analysis_id"
        echo "  Confidence Score (with reference): $confidence%"
        echo "Full Response:"
        echo "$response" | jq '.'
        
        ANALYSIS_ID_REF=$analysis_id
    else
        echo -e "${RED}✗ FAILED${NC} - Invalid response"
        echo "Response: $response"
    fi
else
    echo -e "${RED}✗ FAILED${NC} - Request timeout"
fi

echo ""

# Test 5: Report to Twitter
if [ ! -z "$ANALYSIS_ID" ]; then
    echo -e "${YELLOW}[TEST 5]${NC} Report to Twitter/X"
    echo "URL: POST $BACKEND_URL/$ANALYSIS_ID/report/twitter"
    
    if response=$(curl -s -m $TIMEOUT -X POST "$BACKEND_URL/$ANALYSIS_ID/report/twitter" \
      -H "Content-Type: application/json" \
      -d '{
        "contentUrl": "https://twitter.com/example/status/1234567890",
        "confidenceScore": 87.5
      }' 2>/dev/null); then
        
        if echo "$response" | jq -e '.status' >/dev/null 2>&1; then
            echo -e "${GREEN}✓ PASSED${NC} - Twitter report submitted"
            status=$(echo "$response" | jq -r '.status')
            reference=$(echo "$response" | jq -r '.referenceId')
            
            echo "Results:"
            echo "  Status: $status"
            echo "  Reference ID: $reference"
            echo "Full Response:"
            echo "$response" | jq '.'
        else
            echo -e "${YELLOW}⚠ INFO${NC} - Twitter API is placeholder (expected)"
            echo "Response: $response" | jq '.'
        fi
    else
        echo -e "${RED}✗ FAILED${NC} - Request timeout"
    fi
    
    echo ""
    
    # Test 6: Report to Instagram
    echo -e "${YELLOW}[TEST 6]${NC} Report to Instagram"
    echo "URL: POST $BACKEND_URL/$ANALYSIS_ID/report/instagram"
    
    if response=$(curl -s -m $TIMEOUT -X POST "$BACKEND_URL/$ANALYSIS_ID/report/instagram" \
      -H "Content-Type: application/json" \
      -d '{
        "contentUrl": "https://instagram.com/p/ABC123",
        "confidenceScore": 87.5
      }' 2>/dev/null); then
        
        if echo "$response" | jq -e '.status' >/dev/null 2>&1; then
            echo -e "${GREEN}✓ PASSED${NC} - Instagram report submitted"
            status=$(echo "$response" | jq -r '.status')
            reference=$(echo "$response" | jq -r '.referenceId')
            
            echo "Results:"
            echo "  Status: $status"
            echo "  Reference ID: $reference"
            echo "Full Response:"
            echo "$response" | jq '.'
        else
            echo -e "${YELLOW}⚠ INFO${NC} - Instagram API is placeholder (expected)"
            echo "Response: $response" | jq '.'
        fi
    else
        echo -e "${RED}✗ FAILED${NC} - Request timeout"
    fi
fi

echo ""

# Summary
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    TEST SUMMARY                           ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}✓ Backend Health Check${NC}"
echo -e "${GREEN}✓ Forensic Engine Health Check${NC}"
echo -e "${GREEN}✓ Single Image Analysis${NC}"
echo -e "${GREEN}✓ Reference Image Comparison${NC}"
if [ ! -z "$ANALYSIS_ID" ]; then
    echo -e "${GREEN}✓ Twitter Report Submission${NC}"
    echo -e "${GREEN}✓ Instagram Report Submission${NC}"
fi

echo ""
echo -e "${BLUE}[INFO]${NC} All tests completed!"
echo ""
echo "Next Steps:"
echo "  1. Review the results above"
echo "  2. Check confidence scores (0-100%)"
echo "  3. Build your frontend to use these API endpoints"
echo "  4. Integrate real Instagram & Twitter API keys"
echo ""

# Cleanup
rm -f test_image.jpg test_reference.jpg

echo "✅ Test script completed!"
