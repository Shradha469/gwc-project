#!/bin/bash

# Digital Trust & Ownership Suite - Phase 2 Testing Guide
# Run these commands to test the deepfake detector

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Digital Trust - Phase 2 Testing${NC}"
echo -e "${BLUE}========================================${NC}\n"

# ========================================================================
# 1. Health Check
# ========================================================================

echo -e "${YELLOW}1. Checking Backend Health...${NC}"
curl -s http://localhost:3000/health | jq .
echo ""

# ========================================================================
# 2. Checking Forensic Engine
# ========================================================================

echo -e "${YELLOW}2. Checking Forensic Engine...${NC}"
curl -s http://localhost:5000/health | jq .
echo ""

# ========================================================================
# 3. Test Single Image Analysis
# ========================================================================

echo -e "${YELLOW}3. Testing Single Image Analysis...${NC}"
echo -e "${BLUE}Make sure you have a test image (test.jpg) in current directory${NC}"

if [ -f "test.jpg" ]; then
  echo "Sending test.jpg to analysis endpoint..."
  curl -X POST http://localhost:3000/api/v1/analysis/submit \
    -F "file=@test.jpg" | jq .
  echo ""
else
  echo -e "${YELLOW}Note: No test.jpg found. Skipping image analysis test.${NC}"
  echo "To test: cp /path/to/image.jpg test.jpg && ./test.sh"
  echo ""
fi

# ========================================================================
# 4. Test Reference Comparison
# ========================================================================

echo -e "${YELLOW}4. Testing Reference Comparison...${NC}"
echo -e "${BLUE}This requires two images: suspect.jpg and reference.jpg${NC}"

if [ -f "suspect.jpg" ] && [ -f "reference.jpg" ]; then
  echo "Sending both images for reference comparison..."
  curl -X POST http://localhost:3000/api/v1/analysis/submit-with-reference \
    -F "suspicious_file=@suspect.jpg" \
    -F "reference_file=@reference.jpg" | jq .
  echo ""
else
  echo -e "${YELLOW}Note: Test images not found. Skipping reference comparison test.${NC}"
  echo "To test: cp /path/to/suspect.jpg . && cp /path/to/reference.jpg . && ./test.sh"
  echo ""
fi

# ========================================================================
# 5. Test One-Click Instagram Report
# ========================================================================

echo -e "${YELLOW}5. Testing One-Click Instagram Report...${NC}"
echo -e "${BLUE}Using dummy analysis ID and Instagram URL${NC}"

curl -X POST http://localhost:3000/api/v1/analysis/analysis_test_123/report/instagram \
  -H "Content-Type: application/json" \
  -d '{
    "contentUrl": "https://instagram.com/p/example123",
    "confidenceScore": 85.5,
    "reportReason": "deepfake_media"
  }' | jq .
echo ""

# ========================================================================
# 6. Test One-Click Twitter Report
# ========================================================================

echo -e "${YELLOW}6. Testing One-Click Twitter Report...${NC}"
echo -e "${BLUE}Using dummy analysis ID and Twitter URL${NC}"

curl -X POST http://localhost:3000/api/v1/analysis/analysis_test_123/report/twitter \
  -H "Content-Type: application/json" \
  -d '{
    "contentUrl": "https://twitter.com/user/status/123456",
    "confidenceScore": 87.5,
    "reportReason": "deepfake_media"
  }' | jq .
echo ""

# ========================================================================
# Summary
# ========================================================================

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Testing Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Key endpoints tested:"
echo "  - GET /health - Backend health"
echo "  - POST /api/v1/analysis/submit - Single image analysis"
echo "  - POST /api/v1/analysis/submit-with-reference - Reference comparison"
echo "  - POST /api/v1/analysis/:id/report/instagram - Instagram reporting"
echo "  - POST /api/v1/analysis/:id/report/twitter - Twitter reporting"
echo ""
echo "Next steps:"
echo "  1. Upload real images to test analysis"
echo "  2. Check the confidence scores"
echo "  3. Review the deepfake indicators"
echo "  4. Test reference comparison with two images of the same person"
echo ""
