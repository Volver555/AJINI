import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../entities/message.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(
    senderId: number,
    receiverEmail: string,
    createData: { title: string; content: string },
  ): Promise<Message> {
    const receiver = await this.userRepo.findOne({
      where: { email: receiverEmail },
    });
    if (!receiver) {
      throw new NotFoundException('Destinataire non trouvé');
    }

    const message = this.messageRepo.create({
      senderId,
      receiverId: receiver.id,
      ...createData,
    });

    return this.messageRepo.save(message);
  }

  async findByReceiverId(receiverId: number): Promise<Message[]> {
    return this.messageRepo.find({
      where: { receiverId },
      relations: ['sender'],
      order: { messageDate: 'DESC' },
    });
  }

  async findBySenderId(senderId: number): Promise<Message[]> {
    return this.messageRepo.find({
      where: { senderId },
      relations: ['receiver'],
      order: { messageDate: 'DESC' },
    });
  }

  async remove(id: number, userId: number): Promise<void> {
    const message = await this.messageRepo.findOne({ where: { id } });
    if (!message || message.receiverId !== userId) {
      throw new NotFoundException('Message non trouvé ou non autorisé');
    }
    await this.messageRepo.delete(id);
  }
}

