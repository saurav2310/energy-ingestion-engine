import { Controller, Post, Body, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { TelemetryService } from '../services/telemetry.service';
import { MeterTelemetryDto } from '../dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from '../dto/vehicle-telemetry.dto';

@Controller('v1/telemetry')
export class TelemetryController {
  private readonly logger = new Logger(TelemetryController.name);

  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('meter')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestMeterData(@Body() data: MeterTelemetryDto) {
    this.logger.log(`Received meter telemetry for ${data.meterId}`);
    await this.telemetryService.ingestMeterData(data);
    return { 
      status: 'accepted',
      message: 'Meter telemetry ingested successfully',
      meterId: data.meterId,
    };
  }

  @Post('vehicle')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestVehicleData(@Body() data: VehicleTelemetryDto) {
    this.logger.log(`Received vehicle telemetry for ${data.vehicleId}`);
    await this.telemetryService.ingestVehicleData(data);
    return { 
      status: 'accepted',
      message: 'Vehicle telemetry ingested successfully',
      vehicleId: data.vehicleId,
    };
  }

  @Post('batch/meter')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestMeterDataBatch(@Body() dataArray: MeterTelemetryDto[]) {
    this.logger.log(`Received batch of ${dataArray.length} meter telemetry records`);
    
    await Promise.all(
      dataArray.map(data => this.telemetryService.ingestMeterData(data))
    );
    
    return { 
      status: 'accepted',
      message: 'Meter telemetry batch ingested successfully',
      count: dataArray.length,
    };
  }

  @Post('batch/vehicle')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestVehicleDataBatch(@Body() dataArray: VehicleTelemetryDto[]) {
    this.logger.log(`Received batch of ${dataArray.length} vehicle telemetry records`);
    
    await Promise.all(
      dataArray.map(data => this.telemetryService.ingestVehicleData(data))
    );
    
    return { 
      status: 'accepted',
      message: 'Vehicle telemetry batch ingested successfully',
      count: dataArray.length,
    };
  }
}