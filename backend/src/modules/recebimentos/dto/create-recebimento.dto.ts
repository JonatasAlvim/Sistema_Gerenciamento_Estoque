import {
  IsArray,
  IsNotEmpty,
  IsString,
  ArrayMinSize,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CreateRecebimentoItemDto } from './create-recebimento-item.dto';

export class CreateRecebimentoDto {
  @IsString()
  @IsNotEmpty()
  idfornecedor: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateRecebimentoItemDto)
  itens: CreateRecebimentoItemDto[];
}