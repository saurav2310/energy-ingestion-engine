#!/bin/bash

# Energy Ingestion Engine - Comprehensive Test Script
# This script tests all major functionalities of the system

echo "🧪 Energy Ingestion Engine - System Test"
echo "========================================"
echo ""

API_URL="http://localhost:3000"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to test endpoint
test_endpoint() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local expected_code=$5
    
    echo -n "Testing: $name... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$API_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$API_URL$endpoint" \
            -H "Content-Type: application/json" \
            -d "$data")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" = "$expected_code" ]; then
        echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        return 0
    else
        echo -e "${RED}✗ FAILED${NC} (Expected $expected_code, got $http_code)"
        echo "Response: $body"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        return 1
    fi
}

echo "Step 1: Testing Telemetry Ingestion"
echo "------------------------------------"

# Test meter ingestion
test_endpoint \
    "Meter Telemetry Ingestion" \
    "POST" \
    "/v1/telemetry/meter" \
    '{
        "meterId": "meter_test_001",
        "kwhConsumedAc": 150.5,
        "voltage": 220.5,
        "timestamp": "2024-02-08T10:30:00Z"
    }' \
    "202"

# Test vehicle ingestion
test_endpoint \
    "Vehicle Telemetry Ingestion" \
    "POST" \
    "/v1/telemetry/vehicle" \
    '{
        "vehicleId": "vehicle_test_001",
        "soc": 85.5,
        "kwhDeliveredDc": 42.3,
        "batteryTemp": 28.5,
        "timestamp": "2024-02-08T10:30:00Z"
    }' \
    "202"

echo ""
echo "Step 2: Testing Batch Ingestion"
echo "--------------------------------"

# Test batch meter ingestion
test_endpoint \
    "Batch Meter Telemetry" \
    "POST" \
    "/v1/telemetry/batch/meter" \
    '[
        {
            "meterId": "meter_batch_001",
            "kwhConsumedAc": 100.0,
            "voltage": 220.0,
            "timestamp": "2024-02-08T10:00:00Z"
        },
        {
            "meterId": "meter_batch_002",
            "kwhConsumedAc": 150.0,
            "voltage": 225.0,
            "timestamp": "2024-02-08T10:01:00Z"
        }
    ]' \
    "202"

# Test batch vehicle ingestion
test_endpoint \
    "Batch Vehicle Telemetry" \
    "POST" \
    "/v1/telemetry/batch/vehicle" \
    '[
        {
            "vehicleId": "vehicle_batch_001",
            "soc": 50.0,
            "kwhDeliveredDc": 25.0,
            "batteryTemp": 25.0,
            "timestamp": "2024-02-08T10:00:00Z"
        },
        {
            "vehicleId": "vehicle_batch_002",
            "soc": 75.0,
            "kwhDeliveredDc": 35.0,
            "batteryTemp": 27.0,
            "timestamp": "2024-02-08T10:01:00Z"
        }
    ]' \
    "202"

echo ""
echo "Step 3: Testing Analytics Endpoints"
echo "------------------------------------"

# Give the database a moment to process
sleep 2

# Note: These tests expect you've run generate:historical first
# They will return 404 if no historical data exists

test_endpoint \
    "Performance Analytics (requires historical data)" \
    "GET" \
    "/v1/analytics/performance/vehicle_001" \
    "" \
    "200"

test_endpoint \
    "Efficiency Insights (requires historical data)" \
    "GET" \
    "/v1/analytics/efficiency/vehicle_001" \
    "" \
    "200"

echo ""
echo "Step 4: Testing Validation"
echo "--------------------------"

# Test invalid data (should fail validation)
test_endpoint \
    "Invalid Meter Data (negative voltage)" \
    "POST" \
    "/v1/telemetry/meter" \
    '{
        "meterId": "meter_invalid",
        "kwhConsumedAc": 150.5,
        "voltage": -10,
        "timestamp": "2024-02-08T10:30:00Z"
    }' \
    "400"

# Test invalid data (SoC > 100)
test_endpoint \
    "Invalid Vehicle Data (SoC > 100)" \
    "POST" \
    "/v1/telemetry/vehicle" \
    '{
        "vehicleId": "vehicle_invalid",
        "soc": 150.0,
        "kwhDeliveredDc": 42.3,
        "batteryTemp": 28.5,
        "timestamp": "2024-02-08T10:30:00Z"
    }' \
    "400"

echo ""
echo "========================================"
echo "Test Summary"
echo "========================================"
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${YELLOW}⚠ Some tests failed. Check the output above.${NC}"
    exit 1
fi