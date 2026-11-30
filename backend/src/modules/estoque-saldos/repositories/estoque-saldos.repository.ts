
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EstoqueSaldos } from '../../../entities/estoque_saldos.entity';

@Injectable()
export class EstoqueSaldosRepository {
  constructor(
    @InjectRepository(EstoqueSaldos)
    private readonly repository: Repository<EstoqueSaldos>,
  ) {}

  async findAll() {
    return this.repository.find({
      relations: {
        recebimentoitem: {
          lote: {
            produto: true,
          },
        },
        localizacao: true,
      },
      order: {
        idestoque_saldo: 'DESC',
      },
    });
  }

  async findByProduto(idproduto: string) {
    return this.repository.find({
      where: {
        recebimentoitem: {
          lote: {
            produto: { idproduto },
          },
        },
      },
      relations: {
        recebimentoitem: {
          lote: {
            produto: true,
          },
        },
        localizacao: true,
      },
    });
  }

  async findEstoqueCritico() {
    return this.repository.manager
      .createQueryBuilder()
      .select('produto.idproduto', 'idproduto')
      .addSelect('produto.nome', 'nome')
      .addSelect('produto.estoque_minimo', 'estoque_minimo')
      .addSelect('COALESCE(SUM(saldo.quantidade), 0)', 'quantidade_atual')
      .from('produtos', 'produto')
      .leftJoin('lotes', 'lote', 'lote.idproduto = produto.idproduto')
      .leftJoin(
        'recebimentos_itens',
        'item',
        'item.idlote = lote.idlote',
      )
      .leftJoin(
        'estoque_saldos',
        'saldo',
        'saldo.idrecebimento_item = item.idrecebimento_item',
      )
      .where('produto.ativo = :ativo', { ativo: true })
      .groupBy('produto.idproduto')
      .addGroupBy('produto.nome')
      .addGroupBy('produto.estoque_minimo')
      .having(
        'COALESCE(SUM(saldo.quantidade), 0) < produto.estoque_minimo',
      )
      .getRawMany();
  }

  async findProdutosProximosVencimento() {
    return this.repository.manager
      .createQueryBuilder()
      .select('produto.idproduto', 'idproduto')
      .addSelect('produto.nome', 'nome')
      .addSelect('lote.idlote', 'idlote')
      .addSelect('lote.numero_lote', 'numero_lote')
      .addSelect('lote.data_validade', 'data_validade')
      .addSelect('COALESCE(SUM(saldo.quantidade), 0)', 'quantidade_atual')
      .from('lotes', 'lote')
      .innerJoin(
        'produtos',
        'produto',
        'produto.idproduto = lote.idproduto',
      )
      .leftJoin(
        'recebimentos_itens',
        'item',
        'item.idlote = lote.idlote',
      )
      .leftJoin(
        'estoque_saldos',
        'saldo',
        'saldo.idrecebimento_item = item.idrecebimento_item',
      )
      .where('produto.ativo = :ativo', { ativo: true })
      .andWhere('lote.data_validade IS NOT NULL')
      .andWhere('lote.data_validade >= CURRENT_DATE')
      .andWhere(
        "lote.data_validade <= CURRENT_DATE + INTERVAL '30 days'",
      )
      .groupBy('produto.idproduto')
      .addGroupBy('produto.nome')
      .addGroupBy('lote.idlote')
      .addGroupBy('lote.numero_lote')
      .addGroupBy('lote.data_validade')
      .having('COALESCE(SUM(saldo.quantidade), 0) > 0')
      .orderBy('lote.data_validade', 'ASC')
      .getRawMany();
  }
}
