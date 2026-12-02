import { IsIn, IsOptional, Matches } from 'class-validator';

export class ContatoDto {
  @IsOptional()
  @Matches(/^\+\d{1,4}$/)
  codigo_pais?: string;

  @Matches(/^\d{2}$/, { message: 'DDD deve ter 2 números.' })
  ddd: string;

  @Matches(/^\d{8,9}$/, { message: 'Telefone deve ter 8 ou 9 números.' })
  numero: string;

  @IsIn(['Celular', 'Comercial', 'Fixo', 'WhatsApp'])
  tipo: string;
}
