import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { fileUploadConfig } from '../common/file-upload.config';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('statistics')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  getStatistics() {
    return this.adminService.getStatistics();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users with pagination' })
  getAllUsers(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string) {
    return this.adminService.getAllUsers(
      page ? +page : 1,
      limit ? +limit : 10,
      search,
    );
  }

  @Post('users')
  @ApiOperation({ summary: 'Create a new user' })
  createUser(@Body() userData: any) {
    return this.adminService.createUser(userData);
  }

  @Put('users/:id')
  @ApiOperation({ summary: 'Update a user' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('photo', fileUploadConfig))
  updateUser(
    @Param('id') id: string,
    @Body() updateData: any,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    if (photo) {
      updateData.photo = photo.filename;
    }
    return this.adminService.updateUser(+id, updateData);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete a user' })
  deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(+id);
  }

  @Get('trips')
  @ApiOperation({ summary: 'Get all trips with pagination' })
  getAllTrips(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getAllTrips(page ? +page : 1, limit ? +limit : 10);
  }

  @Get('reservations')
  @ApiOperation({ summary: 'Get all reservations with pagination' })
  getAllReservations(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getAllReservations(page ? +page : 1, limit ? +limit : 10);
  }

  @Put('reservations/:id/status')
  @ApiOperation({ summary: 'Update reservation status' })
  updateReservationStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.adminService.updateReservationStatus(+id, status);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get admin profile' })
  getProfile(@Request() req) {
    return this.adminService.findOne(req.user.userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update admin profile' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('photo', fileUploadConfig))
  updateProfile(
    @Request() req,
    @Body() updateData: any,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    if (photo) {
      updateData.photoAdmin = photo.filename;
    }
    return this.adminService.updateProfile(req.user.userId, updateData);
  }
}
