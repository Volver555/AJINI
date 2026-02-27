import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../entities/vehicle.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepo: Repository<Vehicle>,
  ) {}

  async create(vehicleData: Partial<Vehicle>): Promise<Vehicle> {
    const vehicle = this.vehicleRepo.create(vehicleData);
    return this.vehicleRepo.save(vehicle);
  }

  async findByUserId(userId: number): Promise<Vehicle | null> {
    return this.vehicleRepo.findOne({ where: { userId } });
  }

  async update(id: number, updateData: Partial<Vehicle>): Promise<Vehicle> {
    const vehicle = await this.vehicleRepo.findOne({ where: { id } });
    if (!vehicle) {
      throw new NotFoundException('Véhicule non trouvé');
    }
    await this.vehicleRepo.update(id, updateData);
    return this.vehicleRepo.findOne({ where: { id } });
  }

  async updateByUserId(userId: number, updateData: Partial<Vehicle>): Promise<Vehicle> {
    const vehicle = await this.findByUserId(userId);
    if (!vehicle) {
      throw new NotFoundException('Véhicule non trouvé');
    }
    await this.vehicleRepo.update({ userId }, updateData);
    return this.findByUserId(userId);
  }
}

