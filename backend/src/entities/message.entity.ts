import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('message')
export class Message {
  @PrimaryGeneratedColumn({ name: 'MESSAGE_ID' })
  id: number;

  @Column({ name: 'ID_USER', nullable: true })
  senderId: number;

  @ManyToOne(() => User, (user) => user.sentMessages)
  @JoinColumn({ name: 'ID_USER' })
  sender: User;

  @Column({ name: 'RECEIVER_ID' })
  receiverId: number;

  @ManyToOne(() => User, (user) => user.receivedMessages)
  @JoinColumn({ name: 'RECEIVER_ID' })
  receiver: User;

  @CreateDateColumn({ name: 'MESSAGE_DATE', type: 'datetime', nullable: true })
  messageDate: Date;

  @Column({ name: 'TITLE', length: 255, nullable: true })
  title: string;

  @Column({ name: 'CONTENT', type: 'text', nullable: true })
  content: string;
}

