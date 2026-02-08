import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  const app = await NestFactory.create(AppModule);
  
  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS if needed
  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  logger.log(`🚀 Energy Ingestion Engine is running on: http://localhost:${port}`);
  logger.log(`📊 Analytics endpoint: http://localhost:${port}/v1/analytics/performance/:vehicleId`);
  logger.log(`📥 Telemetry endpoints: http://localhost:${port}/v1/telemetry/meter & /vehicle`);
}

bootstrap();