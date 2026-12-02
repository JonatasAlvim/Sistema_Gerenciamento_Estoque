import {
  IsOptional,
  IsString,
  IsIn,
  IsDateString,
  Matches,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FilterMovimentacoesDto {
  @IsOptional()
  @IsString()
  idproduto?: string;

  @IsOptional()
  @IsString()
  idusuario?: string;

  @IsOptional()
  @IsIn(['ENTRADA', 'SAIDA', 'PERDA'])
  tipo?: 'ENTRADA' | 'SAIDA' | 'PERDA';

  @IsOptional()
  @IsString()
  @Matches(/^\d{1,7}(\.\d{1,3})?$/)
  quantidade?: string;

  @IsOptional()
  @IsDateString()
  dataInicio?: string;

  @IsOptional()
  @IsDateString()
  dataFim?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pagina?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite?: number;
}
