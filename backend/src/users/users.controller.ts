import {
  Controller,
  Get,
  UseGuards,
  Param,
  Put,
  Delete,
  Body,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { fileUploadConfig } from '../common/file-upload.config';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  findAll() {
    return this.usersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  getCurrentUser(@Request() req) {
    return this.usersService.findOne(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('photo', fileUploadConfig))
  updateProfile(
    @Request() req,
    @Body() updateData: any,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    if (photo) {
      updateData.photo = photo.filename;
    }
    return this.usersService.update(req.user.userId, updateData);
  }

  @Put('me/password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user password' })
  updatePassword(@Request() req, @Body() body: { oldPassword: string; newPassword: string }) {
    // Implementation needed - verify old password first
    return this.usersService.update(req.user.userId, { password: body.newPassword });
  }
}
