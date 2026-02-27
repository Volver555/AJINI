import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Trip } from './trip.entity';

@Entity('avis')
export class Review {
  @PrimaryGeneratedColumn({ name: 'AVIS_ID' })
  id: number;

  @Column({ name: 'ID_USER', nullable: true })
  userId: number;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn({ name: 'ID_USER' })
  user: User;

  @Column({ name: 'TRAJET_ID', nullable: true })
  trajetId: number;

  @ManyToOne(() => Trip, (trip) => trip.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'TRAJET_ID' })
  trip: Trip;

  @Column({ name: 'SCORE', type: 'int', nullable: true })
  score: number;

  @Column({ name: 'COMMENTAIRE', length: 300, nullable: true })
  commentaire: string;

  @Column({ name: 'TITRE', length: 50, nullable: true })
  titre: string;

  @CreateDateColumn({ name: 'AVIS_DATE', type: 'datetime', nullable: true })
  avisDate: Date;
}

