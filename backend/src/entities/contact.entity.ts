import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Admin } from './admin.entity';

@Entity('contact')
export class Contact {
  @PrimaryGeneratedColumn({ name: 'id_contact' })
  id: number;

  @Column({ name: 'Id_admin', nullable: true })
  adminId: number;

  @ManyToOne(() => Admin, (admin) => admin.contacts, { nullable: true })
  @JoinColumn({ name: 'Id_admin' })
  admin: Admin;

  @Column({ name: 'nom_complet', length: 255, nullable: true })
  nomComplet: string;

  @Column({ name: 'sujet', length: 255, nullable: true })
  sujet: string;

  @Column({ name: 'email_contact', length: 255, nullable: true })
  emailContact: string;

  @Column({ name: 'message_contact', type: 'text', nullable: true })
  messageContact: string;
}

