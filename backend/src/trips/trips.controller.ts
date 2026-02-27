import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { SearchTripDto } from './dto/search-trip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Trips')
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new trip' })
  create(@Body() createTripDto: CreateTripDto, @Request() req) {
    return this.tripsService.create(createTripDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all trips or search trips' })
  findAll(@Query() searchDto: SearchTripDto) {
    if (Object.keys(searchDto).length > 0) {
      return this.tripsService.search(searchDto);
    }
    return this.tripsService.findAll();
  }

  @Get('latest')
  @ApiOperation({ summary: 'Get latest trips' })
  getLatest(@Query('limit') limit?: string) {
    return this.tripsService.getLatestTrips(limit ? +limit : 6);
  }

  @Get('top-destinations')
  @ApiOperation({ summary: 'Get top destinations' })
  getTopDestinations() {
    return this.tripsService.getTopDestinations();
  }

  @Get('recommendations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get trip recommendations based on user city' })
  getRecommendations(@Request() req) {
    return this.tripsService.getRecommendationsByUserCity(req.user.userId);
  }

  @Get('my-trips')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user trips' })
  getMyTrips(@Request() req) {
    return this.tripsService.findByUserId(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get trip by id' })
  findOne(@Param('id') id: string) {
    return this.tripsService.findOne(+id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update trip' })
  update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateTripDto>,
    @Request() req,
  ) {
    return this.tripsService.update(+id, updateData, req.user.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete trip' })
  remove(@Param('id') id: string, @Request() req) {
    return this.tripsService.remove(+id, req.user.userId);
  }
}
