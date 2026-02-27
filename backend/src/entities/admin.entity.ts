import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { Contact } from './contact.entity';

@Entity('administrateur')
export class Admin {
  @PrimaryGeneratedColumn({ name: 'Id_admin' })
  id: number;

  @Column({ name: 'Nom_Admin', length: 200 })
  nomAdmin: string;

  @Column({ name: 'Prenom_Admin', length: 200 })
  prenomAdmin: string;

  @Column({ name: 'Telephone_Admin', type: 'text' })
  telephoneAdmin: string;

  @Column({ name: 'Email_Admin', length: 200, unique: true })
  emailAdmin: string;

  @Column({ name: 'Photo_Admin', length: 2000 })
  photoAdmin: string;

  @Column({ name: 'Password_admin', length: 120 })
  password: string;

  @OneToMany(() => Contact, (contact) => contact.admin)
  contacts: Contact[];
}

