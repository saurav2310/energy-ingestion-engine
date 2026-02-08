#!/usr/bin/env node

/**
 * Test Data Generator for Energy Ingestion Engine
 * 
 * This script simulates 60-second telemetry data from Smart Meters and EV Vehicles
 * Use this to populate the database with realistic test data
 */

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Simulate 10 vehicles and their corresponding meters
const VEHICLE_IDS = Array.from({ length: 10 }, (_, i) => `vehicle_${String(i + 1).padStart(3, '0')}`);

function generateMeterData(meterId, baselineKwh = 0) {
  // Simulate AC consumption with realistic fluctuations
  const consumption = 0.5 + Math.random() * 2; // 0.5 to 2.5 kWh per minute
  const voltage = 220 + (Math.random() * 20 - 10); // 210-230V

  return {
    meterId,
    kwhConsumedAc: baselineKwh + consumption,
    voltage: Math.round(voltage * 100) / 100,
    timestamp: new Date().toISOString(),
  };
}

function generateVehicleData(vehicleId, baselineSoc = 20) {
  // Simulate DC delivery with conversion efficiency (typically 85-95%)
  const efficiency = 0.85 + Math.random() * 0.1; // 85-95% efficiency
  const acConsumed = 0.5 + Math.random() * 2;
  const dcDelivered = acConsumed * efficiency;
  
  const soc = Math.min(100, baselineSoc + (Math.random() * 2)); // Gradual charge increase
  const batteryTemp = 20 + Math.random() * 15; // 20-35°C

  return {
    vehicleId,
    soc: Math.round(soc * 100) / 100,
    kwhDeliveredDc: Math.round(dcDelivered * 10000) / 10000,
    batteryTemp: Math.round(batteryTemp * 100) / 100,
    timestamp: new Date().toISOString(),
  };
}

async function sendTelemetry(endpoint, data) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`Error sending to ${endpoint}:`, error);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`Network error sending to ${endpoint}:`, error.message);
    return false;
  }
}

async function generateAndSendData() {
  console.log(`\n⏰ [${new Date().toISOString()}] Generating telemetry data...`);

  let successCount = 0;
  let failCount = 0;

  for (const vehicleId of VEHICLE_IDS) {
    const meterId = `meter_${vehicleId}`;
    
    // Generate and send meter data
    const meterData = generateMeterData(meterId);
    const meterSuccess = await sendTelemetry('/v1/telemetry/meter', meterData);
    
    // Generate and send vehicle data
    const vehicleData = generateVehicleData(vehicleId);
    const vehicleSuccess = await sendTelemetry('/v1/telemetry/vehicle', vehicleData);

    if (meterSuccess && vehicleSuccess) {
      successCount += 2;
      console.log(`✅ ${vehicleId}: SoC=${vehicleData.soc}%, AC=${meterData.kwhConsumedAc.toFixed(2)}kWh, DC=${vehicleData.kwhDeliveredDc.toFixed(2)}kWh`);
    } else {
      failCount += 2;
    }

    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log(`\n📊 Batch complete: ${successCount} successful, ${failCount} failed`);
}

async function generateHistoricalData(hours = 24) {
  console.log(`\n🔄 Generating ${hours} hours of historical data...`);
  
  const intervalsPerHour = 60; // 1-minute intervals
  const totalIntervals = hours * intervalsPerHour;

  for (let i = totalIntervals; i > 0; i--) {
    const timestamp = new Date(Date.now() - i * 60 * 1000).toISOString();
    
    const meterBatch = [];
    const vehicleBatch = [];

    for (const vehicleId of VEHICLE_IDS) {
      const meterId = `meter_${vehicleId}`;
      
      meterBatch.push({
        ...generateMeterData(meterId),
        timestamp,
      });

      vehicleBatch.push({
        ...generateVehicleData(vehicleId, 50 + Math.random() * 30),
        timestamp,
      });
    }

    // Send in batches
    await sendTelemetry('/v1/telemetry/batch/meter', meterBatch);
    await sendTelemetry('/v1/telemetry/batch/vehicle', vehicleBatch);

    if (i % 60 === 0) {
      console.log(`📈 Progress: ${totalIntervals - i}/${totalIntervals} intervals (${Math.round((totalIntervals - i) / totalIntervals * 100)}%)`);
    }
  }

  console.log(`\n✅ Historical data generation complete!`);
}

// Main execution
const args = process.argv.slice(2);

if (args.includes('--historical')) {
  const hours = parseInt(args[args.indexOf('--historical') + 1]) || 24;
  generateHistoricalData(hours);
} else if (args.includes('--continuous')) {
  console.log('🔁 Starting continuous telemetry simulation (60-second intervals)...');
  console.log('Press Ctrl+C to stop\n');
  
  generateAndSendData(); // Initial run
  setInterval(generateAndSendData, 60000); // Every 60 seconds
} else {
  console.log('Usage:');
  console.log('  node generate-test-data.js --continuous         # Run continuously every 60s');
  console.log('  node generate-test-data.js --historical [hours] # Generate historical data');
  console.log('  node generate-test-data.js                      # Single run');
  generateAndSendData();
}