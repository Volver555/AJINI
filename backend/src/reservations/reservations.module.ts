import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { Reservation, Trip } from '../entities';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation, Trip])],
  controllers: [ReservationsController],
  providers: [ReservationsService],
})
export class ReservationsModule {}

