import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Localizacoes } from '../../../entities/localizacoes.entity';
import { CreateLocalizacaoDto } from '../dto/create-localizacao.dto';

@Injectable()
export class LocalizacoesRepository {
  constructor(
    @InjectRepository(Localizacoes)
    private readonly repository: Repository<Localizacoes>,
  ) {}

  async findAll(): Promise<Localizacoes[]> {
    return this.repository.find({
      order: {
        idlocalizacao: 'ASC',
      },
    });
  }

  async findById(id: number): Promise<Localizacoes | null> {
    return this.repository.findOne({
      where: { idlocalizacao: id },
    });
  }

  async create(data: CreateLocalizacaoDto): Promise<Localizacoes> {
    const localizacao = this.repository.create(data);
    return this.repository.save(localizacao);
  }
}