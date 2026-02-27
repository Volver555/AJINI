import { IsString, IsDateString, IsNumber, IsArray, IsOptional, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTripDto {
  @ApiProperty()
  @IsString()
  villeDepart: string;

  @ApiProperty()
  @IsString()
  villeArrive: string;

  @ApiProperty()
  @IsDateString()
  dateDepart: string;

  @ApiProperty()
  @IsString()
  heureDepart: string;

  @ApiProperty()
  @IsNumber()
  prix: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @Max(5)
  nombrePlace: number;

  @ApiPropertyOptional()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  stations?: string[];
}

