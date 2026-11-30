import {
  IsOptional,
  IsString,
  IsIn,
  IsDateString,
  Matches,
} from 'class-validator';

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
}