import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  Matches,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty()
  @IsString()
  nom: string;

  @ApiProperty()
  @IsString()
  prenom: string;

  @ApiPropertyOptional()
  @IsEnum(['homme', 'femme'])
  sexe?: string;

  @ApiPropertyOptional()
  @IsDateString()
  dateNaissance?: string;

  @ApiProperty()
  @IsString()
  ville: string;

  @ApiProperty()
  @IsString()
  @Matches(/^(06|07)\d{8}$/, {
    message: 'Le téléphone doit commencer par 06 ou 07 et contenir 10 chiffres',
  })
  telephone: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty()
  @IsString()
  confirmPassword: string;

  @ApiPropertyOptional()
  @IsString()
  @Matches(/^\d{2}\/\d{6,7}$/, {
    message: 'Le format du permis doit être NN/NNNNNN',
  })
  noPermis?: string;
}

