import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateLocalizacaoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  corredor: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  prateleira: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  secao: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  descricao?: string;
}