import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsInt,
  Min,
  MaxLength,
  IsIn,
  IsDateString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';
import { NutricionalDto } from './nutricional.dto';
export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  codigo_produto: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['UN', 'KG', 'L', 'CX', 'PCT', 'DZ', 'G', 'ML'], {
    message: 'Unidade de medida inválida.',
  })
  @MaxLength(10)
  unidade_medida: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  estoque_minimo?: number;

  @IsInt()
  @Min(1)
  idcategoria: number;

  @IsOptional()
  @IsBoolean()
  perecivel?: boolean;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  preco: number;

  @ValidateIf((o) => o.perecivel !== false)
  @IsDateString(
    {},
    { message: 'Data de validade é obrigatória para produtos perecíveis.' },
  )
  data_validade?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => NutricionalDto)
  nutricional?: NutricionalDto;
}
