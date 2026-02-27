import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Reservation, ReservationStatus } from '../entities/reservation.entity';
import { Trip } from '../entities/trip.entity';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private reservationRepo: Repository<Reservation>,
    @InjectRepository(Trip)
    private tripRepo: Repository<Trip>,
    private dataSource: DataSource,
  ) {}

  async create(tripId: number, userId: number, lieuReservation?: string): Promise<Reservation> {
    const trip = await this.tripRepo.findOne({ where: { id: tripId } });
    if (!trip) {
      throw new NotFoundException('Trajet non trouvé');
    }

    if (trip.userId === userId) {
      throw new BadRequestException('Vous ne pouvez pas réserver votre propre trajet');
    }

    if (trip.nombrePlace <= 0) {
      throw new BadRequestException('Plus de places disponibles');
    }

    const existingReservation = await this.reservationRepo.findOne({
      where: { trajetId: tripId, userId },
    });

    if (existingReservation && existingReservation.statut !== ReservationStatus.ANNULE) {
      throw new BadRequestException('Vous avez déjà réservé ce trajet');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.decrement(Trip, { id: tripId }, 'nombrePlace', 1);

      const newReservation = queryRunner.manager.create(Reservation, {
        tripId: tripId,
        userId: userId,
        dateReservation: new Date(),
        lieuReservation: lieuReservation || trip.villeDepart,
        statut: ReservationStatus.RESERVE,
      });

      const savedReservation = await queryRunner.manager.save(newReservation);
      await queryRunner.commitTransaction();

      return this.findOne(savedReservation.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<Reservation[]> {
    return this.reservationRepo.find({
      relations: ['user', 'trip', 'trip.user'],
      order: { dateReservation: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Reservation> {
    const reservation = await this.reservationRepo.findOne({
      where: { id },
      relations: ['user', 'trip', 'trip.user'],
    });
    if (!reservation) {
      throw new NotFoundException('Réservation non trouvée');
    }
    return reservation;
  }

  async findByUserId(userId: number): Promise<Reservation[]> {
    return this.reservationRepo.find({
      where: { userId },
      relations: ['trip', 'trip.user', 'trip.stations'],
      order: { dateReservation: 'DESC' },
    });
  }

  async findByTripId(tripId: number): Promise<Reservation[]> {
    return this.reservationRepo.find({
      where: { trajetId: tripId },
      relations: ['user'],
    });
  }

  async cancel(id: number, userId: number): Promise<Reservation> {
    const reservation = await this.findOne(id);
    if (reservation.userId !== userId) {
      throw new BadRequestException('Vous ne pouvez annuler que vos propres réservations');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.increment(
        Trip,
        { id: reservation.trajetId },
        'nombrePlace',
        1,
      );

      reservation.statut = ReservationStatus.ANNULE;
      await queryRunner.manager.save(reservation);
      await queryRunner.commitTransaction();

      return reservation;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateStatus(id: number, status: ReservationStatus): Promise<Reservation> {
    const reservation = await this.findOne(id);
    const oldStatus = reservation.statut;
    
    if (oldStatus === ReservationStatus.RESERVE && status === ReservationStatus.ANNULE) {
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        await queryRunner.manager.increment(
          Trip,
          { id: reservation.trajetId },
          'nombrePlace',
          1,
        );

        reservation.statut = status;
        await queryRunner.manager.save(reservation);
        await queryRunner.commitTransaction();

        return reservation;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
    }
    
    reservation.statut = status;
    return this.reservationRepo.save(reservation);
  }

  async remove(id: number): Promise<void> {
    await this.reservationRepo.delete(id);
  }
}

