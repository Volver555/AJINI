import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Station } from './station.entity';
import { Reservation } from './reservation.entity';
import { Review } from './review.entity';

@Entity('trajet')
export class Trip {
  @PrimaryGeneratedColumn({ name: 'TRAJET_ID' })
  id: number;

  @Column({ name: 'ID_USER', nullable: true })
  userId: number;

  @ManyToOne(() => User, (user) => user.trips)
  @JoinColumn({ name: 'ID_USER' })
  user: User;

  @Column({ name: 'VILLE_DEPART', length: 30, nullable: true })
  villeDepart: string;

  @Column({ name: 'VILLE_D_ARRIVE', length: 30, nullable: true })
  villeArrive: string;

  @Column({ name: 'DATE_DEPART', type: 'date', nullable: true })
  dateDepart: Date;

  @Column({ name: 'HEURE_DEPART', type: 'time', nullable: true })
  heureDepart: string;

  @Column({ name: 'PRIX', type: 'int', nullable: true })
  prix: number;

  @Column({ name: 'NOMBRE_PLACE', type: 'int', nullable: true })
  nombrePlace: number;

  @OneToMany(() => Station, (station) => station.trip, { cascade: true })
  stations: Station[];

  @OneToMany(() => Reservation, (reservation) => reservation.trip)
  reservations: Reservation[];

  @OneToMany(() => Review, (review) => review.trip)
  reviews: Review[];
}

