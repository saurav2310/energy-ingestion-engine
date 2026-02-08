import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MeterTelemetryHistory } from '../entities/meter-telemetry-history.entity';
import { VehicleTelemetryHistory } from '../entities/vehicle-telemetry-history.entity';
import { MeterCurrentStatus } from '../entities/meter-current-status.entity';
import { VehicleCurrentStatus } from '../entities/vehicle-current-status.entity';
import { MeterTelemetryDto } from '../dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from '../dto/vehicle-telemetry.dto';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);

  constructor(
    @InjectRepository(MeterTelemetryHistory)
    private meterHistoryRepo: Repository<MeterTelemetryHistory>,
    
    @InjectRepository(VehicleTelemetryHistory)
    private vehicleHistoryRepo: Repository<VehicleTelemetryHistory>,
    
    @InjectRepository(MeterCurrentStatus)
    private meterStatusRepo: Repository<MeterCurrentStatus>,
    
    @InjectRepository(VehicleCurrentStatus)
    private vehicleStatusRepo: Repository<VehicleCurrentStatus>,
  ) {}

  /**
   * Ingest meter telemetry data
   * - INSERT into history (cold storage)
   * - UPSERT into current status (hot storage)
   */
  async ingestMeterData(data: MeterTelemetryDto): Promise<void> {
    this.logger.debug(`Ingesting meter data for ${data.meterId}`);

    // 1. Insert into history (append-only)
    const historyEntry = this.meterHistoryRepo.create({
      meterId: data.meterId,
      kwhConsumedAc: data.kwhConsumedAc,
      voltage: data.voltage,
      timestamp: new Date(data.timestamp),
    });
    await this.meterHistoryRepo.insert(historyEntry);

    // 2. Upsert into current status (replace existing)
    await this.meterStatusRepo.upsert(
      {
        meterId: data.meterId,
        kwhConsumedAc: data.kwhConsumedAc,
        voltage: data.voltage,
        lastSeen: new Date(data.timestamp),
        updatedAt: new Date(),
      },
      ['meterId'], // Conflict target - primary key
    );

    this.logger.log(`Meter data ingested for ${data.meterId}`);
  }

  /**
   * Ingest vehicle telemetry data
   * - INSERT into history (cold storage)
   * - UPSERT into current status (hot storage)
   */
  async ingestVehicleData(data: VehicleTelemetryDto): Promise<void> {
    this.logger.debug(`Ingesting vehicle data for ${data.vehicleId}`);

    // 1. Insert into history (append-only)
    const historyEntry = this.vehicleHistoryRepo.create({
      vehicleId: data.vehicleId,
      soc: data.soc,
      kwhDeliveredDc: data.kwhDeliveredDc,
      batteryTemp: data.batteryTemp,
      timestamp: new Date(data.timestamp),
    });
    await this.vehicleHistoryRepo.insert(historyEntry);

    // 2. Upsert into current status (replace existing)
    await this.vehicleStatusRepo.upsert(
      {
        vehicleId: data.vehicleId,
        soc: data.soc,
        kwhDeliveredDc: data.kwhDeliveredDc,
        batteryTemp: data.batteryTemp,
        lastSeen: new Date(data.timestamp),
        updatedAt: new Date(),
      },
      ['vehicleId'], // Conflict target - primary key
    );

    this.logger.log(`Vehicle data ingested for ${data.vehicleId}`);
  }

  /**
   * Get current status of a vehicle (from hot storage)
   */
  async getCurrentVehicleStatus(vehicleId: string): Promise<VehicleCurrentStatus | null> {
    return this.vehicleStatusRepo.findOne({ where: { vehicleId } });
  }

  /**
   * Get current status of a meter (from hot storage)
   */
  async getCurrentMeterStatus(meterId: string): Promise<MeterCurrentStatus | null> {
    return this.meterStatusRepo.findOne({ where: { meterId } });
  }
}