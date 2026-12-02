import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MaxLength,
  MinLength,
  Matches,
  IsDefined,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

import { CreateEnderecoDto } from '../../geografia/endereco/dto/create-endereco.dto';
import { ContatoDto } from './contato.dto';
export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nome: string;

  @IsString()
  @Length(11, 11)
  @Matches(/^\d{11}$/, {
    message: 'CPF deve conter 11 números.',
  })
  cpf: string;

  @IsEmail()
  @MaxLength(80)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha: string;

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateEnderecoDto)
  endereco: CreateEnderecoDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => ContatoDto)
  contato: ContatoDto;
}
