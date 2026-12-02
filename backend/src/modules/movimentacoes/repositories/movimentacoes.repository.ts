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
    motivo: string | null,
    dataMovimentacao: string | undefined,
    manager: EntityManager,
  ): Promise<MovimentacoesEstoque> {
    const repository = manager.getRepository(MovimentacoesEstoque);

    const movimentacao = repository.create({
      estoquesaldo: { idestoque_saldo: idestoqueSaldo },
      usuario: { idusuario },
      tipo_movimentacao: tipo,
      quantidade,
      observacao,
      motivo,

      ...(dataMovimentacao && {
        data_movimentacao: new Date(dataMovimentacao),
      }),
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

  async findHistorico(
    filtros: {
      idproduto?: string;
      idusuario?: string;
      tipo?: 'ENTRADA' | 'SAIDA' | 'PERDA';
      quantidade?: string;
      dataInicio?: string;
      dataFim?: string;
      pagina?: number;
      limite?: number;
    },
    manager: EntityManager,
  ) {
    const query = manager
      .getRepository(MovimentacoesEstoque)
      .createQueryBuilder('mov')
      .leftJoinAndSelect('mov.usuario', 'usuario')
      .leftJoinAndSelect('mov.estoquesaldo', 'saldo')
      .leftJoinAndSelect('saldo.recebimentoitem', 'item')
      .leftJoinAndSelect('item.lote', 'lote')
      .leftJoinAndSelect('lote.produto', 'produto');

    if (filtros.idproduto) {
      query.andWhere('produto.idproduto = :idproduto', {
        idproduto: filtros.idproduto,
      });
    }

    if (filtros.idusuario) {
      query.andWhere('usuario.idusuario = :idusuario', {
        idusuario: filtros.idusuario,
      });
    }

    if (filtros.tipo) {
      query.andWhere('mov.tipo_movimentacao = :tipo', {
        tipo: filtros.tipo,
      });
    }

    if (filtros.quantidade) {
      query.andWhere('mov.quantidade = :quantidade', {
        quantidade: filtros.quantidade,
      });
    }

    if (filtros.dataInicio) {
      query.andWhere('mov.data_movimentacao >= :dataInicio', {
        dataInicio: filtros.dataInicio,
      });
    }

    if (filtros.dataFim) {
      query.andWhere(
        "mov.data_movimentacao < (:dataFim::date + INTERVAL '1 day')",
        { dataFim: filtros.dataFim },
      );
    }

    query.orderBy('mov.data_movimentacao', 'DESC');

    if (filtros.pagina && filtros.limite) {
      query.skip((filtros.pagina - 1) * filtros.limite).take(filtros.limite);
    }

    return query.getManyAndCount();
  }

  async findEntradasPorPeriodo(
    dataInicio: string,
    dataFim: string,
    manager: EntityManager,
  ) {
    const [dados] = await this.findHistorico(
      { tipo: 'ENTRADA', dataInicio, dataFim },
      manager,
    );

    return dados;
  }

  async findLucroBrutoPorMes(ano: number, manager: EntityManager) {
    return manager
      .getRepository(MovimentacoesEstoque)
      .createQueryBuilder('mov')
      .innerJoin('mov.estoquesaldo', 'saldo')
      .innerJoin('saldo.recebimentoitem', 'item')
      .select("TO_CHAR(mov.data_movimentacao, 'YYYY-MM')", 'mes')
      .addSelect(
        'SUM((item.preco_venda - item.preco_custo) * mov.quantidade)',
        'lucro_bruto',
      )
      .addSelect('SUM(item.preco_venda * mov.quantidade)', 'total_vendas')
      .where('mov.tipo_movimentacao = :tipo', {
        tipo: 'SAIDA',
      })
      .andWhere('EXTRACT(YEAR FROM mov.data_movimentacao) = :ano', {
        ano,
      })
      .groupBy("TO_CHAR(mov.data_movimentacao, 'YYYY-MM')")
      .orderBy('mes', 'ASC')
      .getRawMany();
  }

  async findRentabilidadePorFornecedor(manager: EntityManager) {
    return manager
      .getRepository(MovimentacoesEstoque)
      .createQueryBuilder('mov')
      .innerJoin('mov.estoquesaldo', 'saldo')
      .innerJoin('saldo.recebimentoitem', 'item')
      .innerJoin('item.recebimento', 'recebimento')
      .innerJoin('recebimento.fornecedor', 'fornecedor')
      .select('fornecedor.idfornecedor', 'idfornecedor')
      .addSelect('fornecedor.razao_social', 'fornecedor')
      .addSelect('SUM(item.preco_custo * mov.quantidade)', 'custo_total')
      .addSelect('SUM(item.preco_venda * mov.quantidade)', 'total_vendas')
      .addSelect(
        'SUM((item.preco_venda - item.preco_custo) * mov.quantidade)',
        'lucro_bruto',
      )
      .addSelect(
        `(
        SUM((item.preco_venda - item.preco_custo) * mov.quantidade)
        / NULLIF(SUM(item.preco_custo * mov.quantidade), 0)
      ) * 100`,
        'rentabilidade_percentual',
      )
      .where('mov.tipo_movimentacao = :tipo', {
        tipo: 'SAIDA',
      })
      .groupBy('fornecedor.idfornecedor')
      .addGroupBy('fornecedor.razao_social')
      .orderBy('lucro_bruto', 'DESC')
      .getRawMany();
  }
}
