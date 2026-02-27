import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(userData: Partial<User>): Promise<User> {
    // hash password if not already hashed (bcrypt starts with $2)
    if (userData.password && !userData.password.startsWith('$2')) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    const newUser = this.userRepo.create(userData);
    return this.userRepo.save(newUser);
  }

  async findAll(): Promise<User[]> {
    return this.userRepo.find({
      relations: ['vehicle'],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['vehicle'],
    });
    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const emailLower = email.trim().toLowerCase();
    return this.userRepo.findOne({ 
      where: { email: emailLower } 
    });
  }

  async update(id: number, updateData: Partial<User>): Promise<User> {
    if (updateData.password && !updateData.password.startsWith('$2')) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    await this.userRepo.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.userRepo.delete(id);
  }

  async getUserTripsHistory(userId: number): Promise<any> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['trips', 'reservations', 'reservations.trip'],
    });

    const driverTrips = user.trips.map((trip) => ({
      ...trip,
      role: 'Conducteur',
    }));

    const passengerTrips = user.reservations.map((res) => ({
      ...res.trip,
      role: 'Passager',
      reservationId: res.id,
      statutReservation: res.statut,
    }));

    return [...driverTrips, ...passengerTrips].sort((a, b) => {
      const dateA = new Date(a.dateDepart).getTime();
      const dateB = new Date(b.dateDepart).getTime();
      return dateB - dateA;
    });
  }
}
