import { IsString, IsOptional, IsEmail, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  nom?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  prenom?: string;

  @ApiPropertyOptional()
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @Matches(/^(06|07)\d{8}$/, {
    message: 'Le téléphone doit commencer par 06 ou 07 et contenir 10 chiffres',
  })
  telephone?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ville?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @Matches(/^\d{2}\/\d{6,7}$/, {
    message: 'Le format du permis doit être NN/NNNNNN',
  })
  noPermis?: string;
}

