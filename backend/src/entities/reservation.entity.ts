import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Trip } from './trip.entity';

export enum ReservationStatus {
  RESERVE = 'Réservé',
  ANNULE = 'Annulé',
}

@Entity('reservation')
export class Reservation {
  @PrimaryGeneratedColumn({ name: 'ID_RESERVATION' })
  id: number;

  @Column({ name: 'ID_USER', nullable: true })
  userId: number;

  @ManyToOne(() => User, (user) => user.reservations)
  @JoinColumn({ name: 'ID_USER' })
  user: User;

  @Column({ name: 'TRAJET_ID', nullable: true })
  trajetId: number;

  @ManyToOne(() => Trip, (trip) => trip.reservations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'TRAJET_ID' })
  trip: Trip;

  @Column({ name: 'DATE_RESERVATION', type: 'date', nullable: true })
  dateReservation: Date;

  @Column({ name: 'LIEU_RESERVATION', length: 40, nullable: true })
  lieuReservation: string;

  @Column({
    name: 'STATUT',
    type: 'enum',
    enum: ReservationStatus,
    nullable: true,
  })
  statut: ReservationStatus;
}

