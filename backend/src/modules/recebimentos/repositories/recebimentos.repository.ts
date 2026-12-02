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
    const recebimentosItens = manager.create(RecebimentosItens, itens);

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

  async findById(id: string, manager?: EntityManager) {
    const repository = (manager ?? this.dataSource.manager).getRepository(
      Recebimentos,
    );

    return repository.findOne({
      where: { idrecebimento: id },
      relations: {
        fornecedor: true,
        usuario: true,
      },
    });
  }

  async findItensByRecebimento(id: string, manager: EntityManager) {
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

  async findItensByProduto(idproduto: string) {
    return this.dataSource.getRepository(RecebimentosItens).find({
      where: { lote: { produto: { idproduto } } },
      relations: { lote: true },
      order: { idrecebimento_item: 'DESC' },
    });
  }

  async findHistoricoCustosPorFornecedor(idfornecedor?: number) {
    const query = this.dataSource
      .getRepository(RecebimentosItens)
      .createQueryBuilder('item')
      .innerJoin('item.recebimento', 'recebimento')
      .innerJoin('recebimento.fornecedor', 'fornecedor')
      .innerJoin('item.lote', 'lote')
      .innerJoin('lote.produto', 'produto')
      .select('fornecedor.idfornecedor', 'idfornecedor')
      .addSelect('fornecedor.razao_social', 'fornecedor')
      .addSelect('produto.idproduto', 'idproduto')
      .addSelect('produto.nome', 'produto')
      .addSelect('lote.numero_lote', 'numero_lote')
      .addSelect('recebimento.data_recebimento', 'data_recebimento')
      .addSelect('item.quantidade_recebida', 'quantidade_recebida')
      .addSelect('item.preco_custo', 'preco_custo')
      .orderBy('recebimento.data_recebimento', 'DESC');

    if (idfornecedor) {
      query.andWhere('fornecedor.idfornecedor = :idfornecedor', {
        idfornecedor,
      });
    }

    return query.getRawMany();
  }
}
