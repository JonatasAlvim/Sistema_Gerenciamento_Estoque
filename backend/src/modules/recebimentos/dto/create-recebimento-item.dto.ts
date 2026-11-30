import {
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';

export class CreateRecebimentoItemDto {
  @IsString()
  @IsNotEmpty()
  idlote: string;

  @IsString()
  @Matches(/^(?=.*[1-9])\d{1,7}(\.\d{1,3})?$/)
  quantidade_esperada: string;

  @IsString()
  @Matches(/^(0|[1-9]\d{0,6})(\.\d{1,3})?$/)
  quantidade_recebida: string;

  @IsString()
  @Matches(/^(0|[1-9]\d{0,7})(\.\d{1,2})?$/)
  preco_custo: string;

  @IsString()
  @Matches(/^(0|[1-9]\d{0,7})(\.\d{1,2})?$/)
  preco_venda: string;
}