# Quick Start Guide

## For First-Time Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start PostgreSQL
```bash
docker-compose up -d postgres
```

Wait 10 seconds for PostgreSQL to initialize.

### 3. Start the Application
```bash
npm run start:dev
```

You should see:
```
🚀 Energy Ingestion Engine is running on: http://localhost:3000
```

### 4. Generate Test Data (in another terminal)
```bash
# Generate 24 hours of historical data
npm run generate:historical

# This takes ~2 minutes and creates 14,400 records
```

### 5. Test the Analytics Endpoint
```bash
curl http://localhost:3000/v1/analytics/performance/vehicle_001
```

You should see a JSON response with efficiency calculations!

---

## Quick Test Commands

### Send a Single Meter Reading
```bash
curl -X POST http://localhost:3000/v1/telemetry/meter \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter_test_001",
    "kwhConsumedAc": 150.5,
    "voltage": 220.5,
    "timestamp": "2024-02-08T10:30:00Z"
  }'
```

### Send a Single Vehicle Reading
```bash
curl -X POST http://localhost:3000/v1/telemetry/vehicle \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleId": "vehicle_test_001",
    "soc": 85.5,
    "kwhDeliveredDc": 42.3,
    "batteryTemp": 28.5,
    "timestamp": "2024-02-08T10:30:00Z"
  }'
```

### Get Performance Analytics
```bash
curl http://localhost:3000/v1/analytics/performance/vehicle_001
```

### Get Efficiency Insights
```bash
curl http://localhost:3000/v1/analytics/efficiency/vehicle_001
```

---

## Verify Database

```bash
# Connect to PostgreSQL
docker exec -it energy_db psql -U fleet_user -d fleet_energy

# Run queries
SELECT COUNT(*) FROM vehicle_telemetry_history;
SELECT COUNT(*) FROM meter_telemetry_history;
SELECT * FROM vehicle_current_status LIMIT 5;
```

---

## Continuous Simulation

To simulate real-time data ingestion (devices sending data every 60 seconds):

```bash
npm run generate:continuous
```

Keep this running and watch the logs. Stop with Ctrl+C.

---

## Troubleshooting

### "Port 5432 already in use"
```bash
# Stop any existing PostgreSQL
sudo systemctl stop postgresql
# or
docker stop $(docker ps -q --filter "expose=5432")
```

### "Cannot connect to database"
```bash
# Check if PostgreSQL is running
docker-compose ps

# View logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### Start Fresh
```bash
# Stop everything
docker-compose down -v

# Remove database volumes
docker volume prune

# Start again
docker-compose up -d postgres
npm run start:dev
```