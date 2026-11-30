
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

import { Recebimentos } from '../../../entities/recebimentos.entity';
import { RecebimentosItens } from '../../../entities/recebimentosItens.entity';

@Injectable()
export class RecebimentosRepository {
  constructor(private readonly dataSource: DataSource) {}

  async createRecebimento(
    idfornecedor: number,
    idusuario: string,
    manager: EntityManager,
  ) {
    const recebimento = manager.create(Recebimentos, {
      fornecedor: { idfornecedor },
      usuario: { idusuario },
    });

    return manager.save(recebimento);
  }

  async createItens(
    itens: Partial<RecebimentosItens>[],
    manager: EntityManager,
  ) {
    const recebimentosItens = manager.create(
      RecebimentosItens,
      itens,
    );

    return manager.save(recebimentosItens);
  }

  async findAll() {
    return this.dataSource.getRepository(Recebimentos).find({
      relations: {
        fornecedor: true,
        usuario: true,
      },
      order: {
        idrecebimento: 'DESC',
      },
    });
  }

  async findById(id: string) {
    return this.dataSource.getRepository(Recebimentos).findOne({
      where: { idrecebimento: id },
      relations: {
        fornecedor: true,
        usuario: true,
      },
    });
  }

  async findItensByRecebimento(
    id: string,
    manager: EntityManager,
  ) {
    return manager.getRepository(RecebimentosItens).find({
      where: {
        recebimento: { idrecebimento: id },
      },
      relations: {
        lote: {
          produto: true,
        },
      },
    });
  }
}
