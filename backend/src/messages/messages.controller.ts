import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a message' })
  create(
    @Body() createData: { receiverEmail: string; title: string; content: string },
    @Request() req,
  ) {
    return this.messagesService.create(
      req.user.userId,
      createData.receiverEmail,
      { title: createData.title, content: createData.content },
    );
  }

  @Get('received')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get received messages' })
  getReceived(@Request() req) {
    return this.messagesService.findByReceiverId(req.user.userId);
  }

  @Get('sent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get sent messages' })
  getSent(@Request() req) {
    return this.messagesService.findBySenderId(req.user.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a message' })
  remove(@Param('id') id: string, @Request() req) {
    return this.messagesService.remove(+id, req.user.userId);
  }
}

