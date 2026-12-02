import { IsNotEmpty, IsNumberString, IsOptional, IsString, MaxLength } from 'class-validator';

export class NutricionalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  porcao: string;

  @IsString()
  @IsNotEmpty()
  ingredientes: string;

  @IsOptional()
  @IsString()
  alergenicos?: string;

  @IsOptional()
  @IsNumberString()
  valor_energetico_kcal?: string;

  @IsOptional()
  @IsNumberString()
  carboidratos?: string;

  @IsOptional()
  @IsNumberString()
  proteinas?: string;

  @IsOptional()
  @IsNumberString()
  gorduras_totais?: string;

  @IsOptional()
  @IsNumberString()
  sodio?: string;
}