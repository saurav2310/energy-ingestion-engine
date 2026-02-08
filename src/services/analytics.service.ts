import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { VehicleTelemetryHistory } from '../entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../entities/meter-telemetry-history.entity';

export interface PerformanceAnalytics {
  vehicleId: string;
  periodStart: Date;
  periodEnd: Date;
  totalEnergyConsumedAc: number;
  totalEnergyDeliveredDc: number;
  efficiencyRatio: number;
  averageBatteryTemp: number;
  dataPoints: number;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectRepository(VehicleTelemetryHistory)
    private vehicleHistoryRepo: Repository<VehicleTelemetryHistory>,
    
    @InjectRepository(MeterTelemetryHistory)
    private meterHistoryRepo: Repository<MeterTelemetryHistory>,
  ) {}

  /**
   * Get 24-hour performance analytics for a vehicle
   * Uses indexed queries to avoid full table scans
   */
  async getVehiclePerformance(vehicleId: string): Promise<PerformanceAnalytics> {
    this.logger.debug(`Fetching 24-hour analytics for vehicle ${vehicleId}`);

    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Query vehicle data (DC delivered) - uses index on (vehicleId, timestamp)
    const vehicleData = await this.vehicleHistoryRepo
      .createQueryBuilder('v')
      .select('SUM(v.kwhDeliveredDc)', 'totalDc')
      .addSelect('AVG(v.batteryTemp)', 'avgTemp')
      .addSelect('COUNT(*)', 'count')
      .where('v.vehicleId = :vehicleId', { vehicleId })
      .andWhere('v.timestamp >= :start', { start: twentyFourHoursAgo })
      .andWhere('v.timestamp <= :end', { end: now })
      .getRawOne();

    if (!vehicleData || vehicleData.count === '0') {
      throw new NotFoundException(`No data found for vehicle ${vehicleId} in the last 24 hours`);
    }

    // For this assignment, we'll correlate by assuming a 1:1 relationship
    // In production, you'd need a vehicle-to-meter mapping table
    // For now, we'll use a simple naming convention: meter_${vehicleId}
    const meterId = `meter_${vehicleId}`;

    // Query meter data (AC consumed) - uses index on (meterId, timestamp)
    const meterData = await this.meterHistoryRepo
      .createQueryBuilder('m')
      .select('SUM(m.kwhConsumedAc)', 'totalAc')
      .where('m.meterId = :meterId', { meterId })
      .andWhere('m.timestamp >= :start', { start: twentyFourHoursAgo })
      .andWhere('m.timestamp <= :end', { end: now })
      .getRawOne();

    const totalAc = parseFloat(meterData?.totalAc || '0');
    const totalDc = parseFloat(vehicleData.totalDc || '0');
    const avgTemp = parseFloat(vehicleData.avgTemp || '0');

    // Calculate efficiency ratio (DC/AC) - should be < 1 due to conversion losses
    const efficiencyRatio = totalAc > 0 ? totalDc / totalAc : 0;

    return {
      vehicleId,
      periodStart: twentyFourHoursAgo,
      periodEnd: now,
      totalEnergyConsumedAc: totalAc,
      totalEnergyDeliveredDc: totalDc,
      efficiencyRatio: Math.round(efficiencyRatio * 10000) / 10000, // Round to 4 decimals
      averageBatteryTemp: Math.round(avgTemp * 100) / 100, // Round to 2 decimals
      dataPoints: parseInt(vehicleData.count),
    };
  }

  /**
   * Get efficiency analysis with insights
   */
  async getEfficiencyInsights(vehicleId: string): Promise<any> {
    const performance = await this.getVehiclePerformance(vehicleId);
    
    const efficiencyPercent = performance.efficiencyRatio * 100;
    let status: string;
    let recommendation: string;

    if (efficiencyPercent >= 90) {
      status = 'EXCELLENT';
      recommendation = 'System operating at optimal efficiency';
    } else if (efficiencyPercent >= 85) {
      status = 'GOOD';
      recommendation = 'Normal conversion losses detected';
    } else if (efficiencyPercent >= 75) {
      status = 'WARNING';
      recommendation = 'Efficiency below normal - schedule maintenance check';
    } else {
      status = 'CRITICAL';
      recommendation = 'Significant energy loss detected - immediate inspection required';
    }

    return {
      ...performance,
      efficiencyPercent: Math.round(efficiencyPercent * 100) / 100,
      status,
      recommendation,
      energyLoss: performance.totalEnergyConsumedAc - performance.totalEnergyDeliveredDc,
    };
  }
}