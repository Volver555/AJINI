import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { Vehicle } from './vehicle.entity';
import { Trip } from './trip.entity';
import { Reservation } from './reservation.entity';
import { Review } from './review.entity';
import { Message } from './message.entity';

@Entity('utilisateur')
export class User {
  @PrimaryGeneratedColumn({ name: 'ID_USER' })
  id: number;

  @Column({ name: 'NOM', length: 40, nullable: true })
  nom: string;

  @Column({ name: 'PRENOM', length: 40, nullable: true })
  prenom: string;

  @Column({ name: 'SEXE', length: 10, nullable: true })
  sexe: string;

  @Column({ name: 'DATE_NAISSANCE', type: 'date', nullable: true })
  dateNaissance: Date;

  @Column({ name: 'VILLE', length: 20, nullable: true })
  ville: string;

  @Column({ name: 'TELEPHONE', length: 20, nullable: true })
  telephone: string;

  @Column({ name: 'EMAIL', length: 50, nullable: true, unique: true })
  email: string;

  @Column({ name: 'PHOTO', type: 'text', nullable: true })
  photo: string;

  @CreateDateColumn({ name: 'DATE_INSCRIPTION', type: 'date' })
  dateInscription: Date;

  @Column({ name: 'NO_PERMIS', length: 20, nullable: true })
  noPermis: string;

  @Column({ name: 'mdp', length: 120 })
  password: string;

  @OneToOne(() => Vehicle, (vehicle) => vehicle.user)
  vehicle: Vehicle;

  @OneToMany(() => Trip, (trip) => trip.user)
  trips: Trip[];

  @OneToMany(() => Reservation, (reservation) => reservation.user)
  reservations: Reservation[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, (message) => message.receiver)
  receivedMessages: Message[];
}

