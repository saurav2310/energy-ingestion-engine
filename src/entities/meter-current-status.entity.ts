import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('meter_current_status')
export class MeterCurrentStatus {
  @PrimaryColumn({ name: 'meter_id', type: 'varchar', length: 100 })
  meterId: string;

  @Column({ name: 'kwh_consumed_ac', type: 'decimal', precision: 10, scale: 4 })
  kwhConsumedAc: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  voltage: number;

  @Column({ name: 'last_seen', type: 'timestamptz' })
  lastSeen: Date;

  @Column({ name: 'updated_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}