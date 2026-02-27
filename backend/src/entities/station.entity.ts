import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Trip } from './trip.entity';

@Entity('station')
export class Station {
  @PrimaryGeneratedColumn({ name: 'STATION_ID' })
  id: number;

  @Column({ name: 'TRAJET_ID', nullable: true })
  trajetId: number;

  @ManyToOne(() => Trip, (trip) => trip.stations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'TRAJET_ID' })
  trip: Trip;

  @Column({ name: 'DESCRIPTION', length: 400, nullable: true })
  description: string;
}

