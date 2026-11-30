import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
  ValidateIf,
  Matches,
} from 'class-validator';

export class CreateFornecedorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  razao_social: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  nome_fantasia?: string;

  @IsIn(['PF', 'PJ'])
  tipo_pessoa: 'PF' | 'PJ';

  @ValidateIf((o) => o.tipo_pessoa === 'PF')
  @IsString()
  @Length(11, 11)
  @Matches(/^\d{11}$/)
  cpf?: string;

  @ValidateIf((o) => o.tipo_pessoa === 'PJ')
  @IsString()
  @Length(14, 14)
  @Matches(/^\d{14}$/)
  cnpj?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  inscricao_estadual?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(80)
  email?: string;

  @IsInt()
  @Min(1)
  idendereco: number;
}