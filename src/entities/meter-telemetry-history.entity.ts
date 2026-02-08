import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('meter_telemetry_history')
@Index(['meterId', 'timestamp']) // Composite index for efficient queries
@Index(['timestamp']) // For time-based queries
export class MeterTelemetryHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'meter_id', type: 'varchar', length: 100 })
  meterId: string;

  @Column({ name: 'kwh_consumed_ac', type: 'decimal', precision: 10, scale: 4 })
  kwhConsumedAc: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  voltage: number;

  @Column({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}