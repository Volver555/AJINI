import { IsString, IsDateString, IsNumber, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchTripDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  villeDepart?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  villeArrive?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  passengers?: number;
}

