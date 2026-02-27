import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from '../entities/contact.entity';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,
  ) {}

  async create(createData: {
    nomComplet: string;
    sujet: string;
    emailContact: string;
    messageContact: string;
  }): Promise<Contact> {
    const contact = this.contactRepo.create(createData);
    return this.contactRepo.save(contact);
  }

  async findAll(): Promise<Contact[]> {
    return this.contactRepo.find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Contact> {
    return this.contactRepo.findOne({ where: { id } });
  }
}

