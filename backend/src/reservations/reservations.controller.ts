import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReservationStatus } from '../entities/reservation.entity';

@ApiTags('Reservations')
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post('trips/:tripId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a reservation' })
  create(
    @Param('tripId') tripId: string,
    @Body('lieuReservation') lieuReservation: string,
    @Request() req,
  ) {
    return this.reservationsService.create(+tripId, req.user.userId, lieuReservation);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all reservations' })
  findAll() {
    return this.reservationsService.findAll();
  }

  @Get('my-reservations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user reservations' })
  getMyReservations(@Request() req) {
    return this.reservationsService.findByUserId(req.user.userId);
  }

  @Get('trips/:tripId')
  @ApiOperation({ summary: 'Get reservations for a trip' })
  getByTripId(@Param('tripId') tripId: string) {
    return this.reservationsService.findByTripId(+tripId);
  }

  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel a reservation' })
  cancel(@Param('id') id: string, @Request() req) {
    return this.reservationsService.cancel(+id, req.user.userId);
  }

  @Post(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update reservation status (admin)' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ReservationStatus,
  ) {
    return this.reservationsService.updateStatus(+id, status);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a reservation' })
  remove(@Param('id') id: string) {
    return this.reservationsService.remove(+id);
  }
}

