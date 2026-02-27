import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('voiture')
export class Vehicle {
  @PrimaryGeneratedColumn({ name: 'ID_VOITURE' })
  id: number;

  @Column({ name: 'ID_USER', nullable: true })
  userId: number;

  @ManyToOne(() => User, (user) => user.vehicle)
  @JoinColumn({ name: 'ID_USER' })
  user: User;

  @Column({ name: 'MARQUE', length: 30, nullable: true })
  marque: string;

  @Column({ name: 'MODELE', length: 39, nullable: true })
  modele: string;

  @Column({ name: 'COULEUR', length: 30, nullable: true })
  couleur: string;

  @Column({ name: 'NOMBRE_DE_PLACE', type: 'int', nullable: true })
  nombreDePlace: number;

  @Column({ name: 'CATEGORIES', length: 30, nullable: true })
  categories: string;
}

