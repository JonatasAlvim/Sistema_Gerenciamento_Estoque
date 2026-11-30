import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

import { LocalizacoesRepository } from './repositories/localizacoes.repository';
import { CreateLocalizacaoDto } from './dto/create-localizacao.dto';

@Injectable()
export class LocalizacoesService {
  constructor(
    private readonly localizacoesRepository: LocalizacoesRepository,
  ) {}

  async findAll() {
    return this.localizacoesRepository.findAll();
  }

  async findById(id: number) {
    const localizacao = await this.localizacoesRepository.findById(id);

    if (!localizacao) {
      throw new NotFoundException('Localização não encontrada.');
    }

    return localizacao;
  }

  async create(data: CreateLocalizacaoDto) {
    try {
      return await this.localizacoesRepository.create(data);
    } catch (error) {
    if (
     error instanceof QueryFailedError &&
     (error as any).driverError?.code === '23505'
     ) {
    throw new ConflictException(
      'Essa combinação de corredor, prateleira e seção já existe.',
      );
    }
    throw error;
    }
  }
}