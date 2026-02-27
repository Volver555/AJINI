import { Controller, Post, Get, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post('trips/:tripId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update a review' })
  createOrUpdate(
    @Param('tripId') tripId: string,
    @Body() createData: { score: number; titre: string; commentaire: string },
    @Request() req,
  ) {
    return this.reviewsService.createOrUpdate(+tripId, req.user.userId, createData);
  }

  @Get('trips/:tripId')
  @ApiOperation({ summary: 'Get reviews for a trip' })
  getByTripId(@Param('tripId') tripId: string) {
    return this.reviewsService.findByTripId(+tripId);
  }
}

