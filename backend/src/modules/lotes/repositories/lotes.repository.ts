import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { Lotes } from '../../../entities/lotes.entity';

@Injectable()
export class LotesRepository {
  constructor(
    @InjectRepository(Lotes)
    private readonly repository: Repository<Lotes>,
  ) {}

  async findAll(): Promise<Lotes[]> {
    return this.repository.find({
      relations: {
        produto: true,
      },
      order: {
        idlote: 'ASC',
      },
    });
  }

  async findById(id: string): Promise<Lotes | null> {
    return this.repository.findOne({
      where: { idlote: id },
      relations: {
        produto: true,
      },
    });
  }

async findByProdutoENumero(
  idproduto: string,
  numeroLote: string,
): Promise<Lotes | null> {
  return this.repository
    .createQueryBuilder('lote')
    .innerJoin('lote.produto', 'produto')
    .where('produto.idproduto = :idproduto', { idproduto })
    .andWhere('lote.numero_lote = :numeroLote', { numeroLote })
    .getOne();
}

  async create(data: Partial<Lotes>): Promise<Lotes> {
    const lote = this.repository.create(data);
    return this.repository.save(lote);
  }

  async findByIdWithManager(
    id: string,
    manager: EntityManager,
  ): Promise<Lotes | null> {
    return manager.getRepository(Lotes).findOne({
      where: { idlote: id },
      relations: {
        produto: true,
      },
    });
  }
}