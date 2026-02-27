import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { Trip } from '../entities/trip.entity';
import { Station } from '../entities/station.entity';
import { User } from '../entities/user.entity';
import { CreateTripDto } from './dto/create-trip.dto';
import { SearchTripDto } from './dto/search-trip.dto';

@Injectable()
export class TripsService {
  constructor(
    @InjectRepository(Trip)
    private tripRepo: Repository<Trip>,
    @InjectRepository(Station)
    private stationRepo: Repository<Station>,
  ) {}

  async create(createTripDto: CreateTripDto, userId: number): Promise<Trip> {
    const { stations, ...tripData } = createTripDto;

    const dateTimeStr = createTripDto.dateDepart;
    const [datePart, timePart] = dateTimeStr.split('T');
    const heureDepart = timePart || createTripDto.heureDepart;

    const newTrip = this.tripRepo.create({
      ...tripData,
      dateDepart: datePart,
      heureDepart: heureDepart,
      userId: userId,
    });

    const savedTrip = await this.tripRepo.save(newTrip);

    if (stations && stations.length > 0) {
      const stationsToSave = stations.map((stationDesc) =>
        this.stationRepo.create({
          trip: savedTrip,
          description: stationDesc,
        }),
      );
      await this.stationRepo.save(stationsToSave);
    }

    return this.findOne(savedTrip.id);
  }

  async findAll(): Promise<Trip[]> {
    return this.tripRepo.find({
      relations: ['user', 'stations', 'reservations', 'reviews'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Trip> {
    const trip = await this.tripRepo.findOne({
      where: { id },
      relations: ['user', 'user.vehicle', 'stations', 'reservations', 'reservations.user', 'reviews', 'reviews.user'],
    });
    if (!trip) {
      throw new NotFoundException('Trajet non trouvé');
    }
    return trip;
  }

  async search(searchDto: SearchTripDto): Promise<Trip[]> {
    const query = this.tripRepo.createQueryBuilder('trip')
      .leftJoinAndSelect('trip.user', 'user')
      .leftJoinAndSelect('user.vehicle', 'vehicle')
      .leftJoinAndSelect('trip.stations', 'stations')
      .leftJoinAndSelect('trip.reservations', 'reservations')
      .where('trip.nombrePlace > 0');

    if (searchDto.villeDepart) {
      query.andWhere('trip.villeDepart LIKE :villeDepart', {
        villeDepart: `%${searchDto.villeDepart}%`,
      });
    }

    if (searchDto.villeArrive) {
      query.andWhere('trip.villeArrive LIKE :villeArrive', {
        villeArrive: `%${searchDto.villeArrive}%`,
      });
    }

    let startDate: Date;
    let endDate: Date;
    
    if (searchDto.date) {
      const searchDate = new Date(searchDto.date);
      startDate = new Date(searchDate);
      startDate.setDate(startDate.getDate() - 15);
      endDate = new Date(searchDate);
      endDate.setDate(endDate.getDate() + 15);
    } else {
      const today = new Date();
      startDate = new Date(today);
      startDate.setDate(startDate.getDate() - 15);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 15);
    }

    query.andWhere('trip.dateDepart BETWEEN :startDate AND :endDate', {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });

    if (searchDto.passengers) {
      query.andWhere('trip.nombrePlace >= :passengers', {
        passengers: searchDto.passengers,
      });
    }

    return query.getMany();
  }

  async findByUserId(userId: number): Promise<Trip[]> {
    return this.tripRepo.find({
      where: { userId },
      relations: ['stations', 'reservations', 'reviews'],
      order: { dateDepart: 'DESC' },
    });
  }

  async update(id: number, updateData: Partial<CreateTripDto>, userId: number): Promise<Trip> {
    const trip = await this.findOne(id);
    if (trip.userId !== userId) {
      throw new BadRequestException('Vous ne pouvez modifier que vos propres trajets');
    }
    
    const dataToUpdate: any = { ...updateData };
    
    if (updateData.dateDepart && typeof updateData.dateDepart === 'string') {
      if (updateData.dateDepart.includes('T')) {
        const [datePart, timePart] = updateData.dateDepart.split('T');
        dataToUpdate.dateDepart = datePart;
        if (timePart) {
          dataToUpdate.heureDepart = timePart;
        }
      } else {
        dataToUpdate.dateDepart = updateData.dateDepart;
      }
    }
    
    await this.tripRepo.update(id, dataToUpdate);
    return this.findOne(id);
  }

  async remove(id: number, userId: number): Promise<void> {
    const trip = await this.findOne(id);
    if (trip.userId !== userId) {
      throw new BadRequestException('Vous ne pouvez supprimer que vos propres trajets');
    }
    await this.tripRepo.delete(id);
  }

  async getLatestTrips(limit: number = 6): Promise<Trip[]> {
    return this.tripRepo.find({
      relations: ['user', 'user.vehicle', 'stations'],
      order: { id: 'DESC' },
      take: limit,
    });
  }

  async getTopDestinations(): Promise<any[]> {
    return this.tripRepo
      .createQueryBuilder('trip')
      .select('trip.villeArrive', 'villeArrive')
      .addSelect('COUNT(*)', 'trajet_count')
      .groupBy('trip.villeArrive')
      .orderBy('trajet_count', 'DESC')
      .limit(5)
      .getRawMany();
  }

  async getRecommendationsByUserCity(userId: number): Promise<Trip[]> {
    const userRepo = this.tripRepo.manager.getRepository(User);
    const user = await userRepo.findOne({ 
      where: { id: userId } 
    });
    if (!user || !user.ville) {
      return [];
    }

    return this.tripRepo.find({
      where: { villeDepart: user.ville },
      relations: ['user', 'stations'],
      order: { dateDepart: 'ASC' },
      take: 5,
    });
  }
}
