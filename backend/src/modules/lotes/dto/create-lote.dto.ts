import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsDateString,
  Matches,
} from 'class-validator';

export class CreateLoteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  numero_lote: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[1-9]\d*$/, {
    message: 'ID do produto deve ser um número inteiro positivo.',
  })
  idproduto: string;

  @IsOptional()
  @IsDateString()
  data_validade?: string;
}