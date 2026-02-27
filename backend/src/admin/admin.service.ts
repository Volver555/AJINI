import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin } from '../entities/admin.entity';
import { User } from '../entities/user.entity';
import { Trip } from '../entities/trip.entity';
import { Reservation } from '../entities/reservation.entity';
import { Contact } from '../entities/contact.entity';
import { Review } from '../entities/review.entity';
import { Message } from '../entities/message.entity';
import { Vehicle } from '../entities/vehicle.entity';
import { Station } from '../entities/station.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminRepo: Repository<Admin>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Trip)
    private tripRepo: Repository<Trip>,
    @InjectRepository(Reservation)
    private reservationRepo: Repository<Reservation>,
    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,
  ) {}

  async findByEmail(email: string): Promise<Admin | null> {
    return this.adminRepo.findOne({ where: { emailAdmin: email } });
  }

  async findOne(id: number): Promise<Admin> {
    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) {
      throw new NotFoundException('Admin non trouvé');
    }
    return admin;
  }

  async updateProfile(id: number, updateData: Partial<Admin>): Promise<Admin> {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    await this.adminRepo.update(id, updateData);
    return this.findOne(id);
  }

  async getStatistics() {
    const [usersCount, tripsCount, reservationsCount, contactsCount] = await Promise.all([
      this.userRepo.count(),
      this.tripRepo.count(),
      this.reservationRepo.count(),
      this.contactRepo.count(),
    ]);

    const latestTrips = await this.tripRepo.find({
      relations: ['user'],
      order: { id: 'DESC' },
      take: 5,
    });

    const latestContacts = await this.contactRepo.find({
      order: { id: 'DESC' },
      take: 5,
    });

    return {
      users: usersCount,
      trips: tripsCount,
      reservations: reservationsCount,
      contacts: contactsCount,
      latestTrips,
      latestContacts,
    };
  }

  async getAllUsers(page: number = 1, limit: number = 10, search?: string) {
    const queryBuilder = this.userRepo.createQueryBuilder('user')
      .leftJoinAndSelect('user.vehicle', 'vehicle')
      .orderBy('user.dateInscription', 'DESC');

    if (search) {
      queryBuilder.where(
        '(user.nom LIKE :search OR user.prenom LIKE :search OR user.email LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createUser(userData: Partial<User>): Promise<User> {
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    const user = this.userRepo.create(userData);
    return this.userRepo.save(user);
  }

  async updateUser(id: number, updateData: Partial<User>): Promise<User> {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    await this.userRepo.update(id, updateData);
    return this.userRepo.findOne({ where: { id }, relations: ['vehicle'] });
  }

  async deleteUser(id: number): Promise<void> {
    // Cascade delete is handled by database foreign keys
    await this.userRepo.delete(id);
  }

  async getAllTrips(page: number = 1, limit: number = 10) {
    const [data, total] = await this.tripRepo.findAndCount({
      relations: ['user', 'stations', 'reservations'],
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllReservations(page: number = 1, limit: number = 10) {
    const [data, total] = await this.reservationRepo.findAndCount({
      relations: ['user', 'trip', 'trip.user'],
      order: { dateReservation: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateReservationStatus(id: number, status: string): Promise<Reservation> {
    await this.reservationRepo.update(id, { statut: status as any });
    return this.reservationRepo.findOne({
      where: { id },
      relations: ['user', 'trip'],
    });
  }
}
