import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  IsDateString,
} from 'class-validator';

export class CreateMovimentacaoDto {
  @IsString()
  @IsNotEmpty()
  idrecebimentoItem: string;

  @IsInt()
  @Min(1)
  idlocalizacao: number;

  @IsIn(['ENTRADA', 'SAIDA', 'PERDA'])
  tipo: 'ENTRADA' | 'SAIDA' | 'PERDA';

  @IsString()
  @Matches(/^(?=.*[1-9])\d{1,7}(\.\d{1,3})?$/, {
    message:
      'A quantidade deve ser positiva, com até 3 casas decimais e no máximo 9999999.999.',
  })
  quantidade: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacao?: string;

  @IsOptional()
  @IsIn([
    'COMPRA',
    'BONIFICACAO',
    'DEVOLUCAO',
    'VENDA',
    'USO_INTERNO',
    'DEVOLUCAO_FORNECEDOR',
  ])
  motivo?: string;

  @IsOptional()
  @IsDateString()
  data_movimentacao?: string;
}
