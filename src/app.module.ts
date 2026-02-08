import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelemetryController } from './controllers/telemetry.controller';
import { AnalyticsController } from './controllers/analytics.controller';
import { TelemetryService } from './services/telemetry.service';
import { AnalyticsService } from './services/analytics.service';
import { MeterTelemetryHistory } from './entities/meter-telemetry-history.entity';
import { VehicleTelemetryHistory } from './entities/vehicle-telemetry-history.entity';
import { MeterCurrentStatus } from './entities/meter-current-status.entity';
import { VehicleCurrentStatus } from './entities/vehicle-current-status.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: configService.get('DATABASE_PORT'),
        username: configService.get('DATABASE_USER'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        entities: [
          MeterTelemetryHistory,
          VehicleTelemetryHistory,
          MeterCurrentStatus,
          VehicleCurrentStatus,
        ],
        synchronize: true, // Only for development! Use migrations in production
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([
      MeterTelemetryHistory,
      VehicleTelemetryHistory,
      MeterCurrentStatus,
      VehicleCurrentStatus,
    ]),
  ],
  controllers: [TelemetryController, AnalyticsController],
  providers: [TelemetryService, AnalyticsService],
})
export class AppModule {}