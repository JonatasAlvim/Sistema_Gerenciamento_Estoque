import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from 'typeorm';

import { MovimentacoesEstoque } from '../../../entities/movimentacoesEstoque.entity';
import { EstoqueSaldos } from '../../../entities/estoque_saldos.entity';

@Injectable()
export class MovimentacoesRepository {

  async findSaldo(
    idrecebimentoItem: string,
    idlocalizacao: number,
    manager: EntityManager,
  ): Promise<EstoqueSaldos | null> {
    return manager
      .getRepository(EstoqueSaldos)
      .createQueryBuilder('saldo')
      .setLock('pessimistic_write')
      .where('saldo.recebimentoitem = :idrecebimentoItem', {
        idrecebimentoItem,
      })
      .andWhere('saldo.localizacao = :idlocalizacao', {
        idlocalizacao,
      })
      .getOne();
  }

  async createSaldo(
    idrecebimentoItem: string,
    idlocalizacao: number,
    manager: EntityManager,
  ): Promise<EstoqueSaldos> {
    const repository = manager.getRepository(EstoqueSaldos);

    const saldo = repository.create({
      recebimentoitem: { idrecebimento_item: idrecebimentoItem },
      localizacao: { idlocalizacao },
      quantidade: '0',
    });

    return repository.save(saldo);
  }

  async updateSaldo(
    idestoqueSaldo: string,
    quantidade: string,
    tipo: 'ENTRADA' | 'SAIDA' | 'PERDA',
    manager: EntityManager,
  ): Promise<void> {

    const query = manager
      .createQueryBuilder()
      .update(EstoqueSaldos)
      .set({
        quantidade:
          tipo === 'ENTRADA'
            ? () => '"quantidade" + :valor'
            : () => '"quantidade" - :valor',
        atualizado_em: () => 'CURRENT_TIMESTAMP',
      })
      .where('idestoque_saldo = :idestoqueSaldo')
      .setParameters({
        idestoqueSaldo,
        valor: quantidade,
      });

    if (tipo !== 'ENTRADA') {
      query.andWhere('"quantidade" >= :valor');
    }

    const resultado = await query.execute();

    if (resultado.affected !== 1) {
      throw new BadRequestException(
        'Não foi possível atualizar o saldo. Verifique a quantidade disponível.',
      );
    }
  }

  async createMovimentacao(
    idestoqueSaldo: string,
    idusuario: string,
    tipo: 'ENTRADA' | 'SAIDA' | 'PERDA',
    quantidade: string,
    observacao: string | null,
    manager: EntityManager,
  ): Promise<MovimentacoesEstoque> {
    const repository = manager.getRepository(MovimentacoesEstoque);

    const movimentacao = repository.create({
      estoquesaldo: { idestoque_saldo: idestoqueSaldo },
      usuario: { idusuario },
      tipo_movimentacao: tipo,
      quantidade,
      observacao,
    });

    return repository.save(movimentacao);
  }

  async sumEntradas(
    idrecebimentoItem: string,
    manager: EntityManager,
  ): Promise<string> {
    const resultado = await manager
      .getRepository(MovimentacoesEstoque)
      .createQueryBuilder('mov')
      .innerJoin('mov.estoquesaldo', 'saldo')
      .select('COALESCE(SUM(mov.quantidade), 0)', 'total')
      .where('mov.tipo_movimentacao = :tipo', {
        tipo: 'ENTRADA',
      })
      .andWhere('saldo.recebimentoitem = :idrecebimentoItem', {
        idrecebimentoItem,
      })
      .getRawOne();

    return resultado.total;
  }
}
