import { Controller, Get, Param, Logger } from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';

@Controller('v1/analytics')
export class AnalyticsController {
  private readonly logger = new Logger(AnalyticsController.name);

  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('performance/:vehicleId')
  async getVehiclePerformance(@Param('vehicleId') vehicleId: string) {
    this.logger.log(`Fetching performance analytics for vehicle ${vehicleId}`);
    return this.analyticsService.getVehiclePerformance(vehicleId);
  }

  @Get('efficiency/:vehicleId')
  async getEfficiencyInsights(@Param('vehicleId') vehicleId: string) {
    this.logger.log(`Fetching efficiency insights for vehicle ${vehicleId}`);
    return this.analyticsService.getEfficiencyInsights(vehicleId);
  }
}