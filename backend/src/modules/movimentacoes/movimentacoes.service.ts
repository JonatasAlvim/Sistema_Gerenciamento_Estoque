import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

import { MovimentacoesRepository } from './repositories/movimentacoes.repository';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { RecebimentosItens } from '../../entities/recebimentosItens.entity';
import { FilterMovimentacoesDto } from './dto/filter-movimentacoes.dto';

function toMilesimos(valor: string): bigint {
  const [inteiro, decimal = ''] = valor.split('.');

  return BigInt(inteiro) * 1000n + BigInt(decimal.padEnd(3, '0'));
}

@Injectable()
export class MovimentacoesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly movimentacoesRepository: MovimentacoesRepository,
  ) {}

  async registrarMovimentacao(dto: CreateMovimentacaoDto, idusuario: string) {
    return this.dataSource.transaction(async (manager) => {
      const recebimentoItem = await manager
        .getRepository(RecebimentosItens)
        .findOne({
          where: {
            idrecebimento_item: dto.idrecebimentoItem,
          },
          lock: {
            mode: 'pessimistic_write',
          },
        });

      if (!recebimentoItem) {
        throw new NotFoundException('Item de recebimento não encontrado.');
      }

      const quantidade = toMilesimos(dto.quantidade);

      if (dto.tipo === 'ENTRADA') {
        const totalEntradas = toMilesimos(
          await this.movimentacoesRepository.sumEntradas(
            dto.idrecebimentoItem,
            manager,
          ),
        );

        const quantidadeRecebida = toMilesimos(
          recebimentoItem.quantidade_recebida,
        );

        if (totalEntradas + quantidade > quantidadeRecebida) {
          throw new BadRequestException(
            'A quantidade informada ultrapassa o total efetivamente recebido.',
          );
        }
      }

      let saldo = await this.movimentacoesRepository.findSaldo(
        dto.idrecebimentoItem,
        dto.idlocalizacao,
        manager,
      );

      if (!saldo) {
        if (dto.tipo !== 'ENTRADA') {
          throw new BadRequestException(
            'Não existe saldo disponível nesta localização.',
          );
        }

        saldo = await this.movimentacoesRepository.createSaldo(
          dto.idrecebimentoItem,
          dto.idlocalizacao,
          manager,
        );
      }

      if (dto.tipo !== 'ENTRADA') {
        if (toMilesimos(saldo.quantidade) < quantidade) {
          throw new BadRequestException(
            'Quantidade superior ao saldo disponível.',
          );
        }
      }

      await this.movimentacoesRepository.updateSaldo(
        saldo.idestoque_saldo,
        dto.quantidade,
        dto.tipo,
        manager,
      );

      const movimentacao =
        await this.movimentacoesRepository.createMovimentacao(
          saldo.idestoque_saldo,
          idusuario,
          dto.tipo,
          dto.quantidade,
          dto.observacao ?? null,
          dto.motivo ?? null,
          dto.data_movimentacao,
          manager,
        );

      return movimentacao;
    });
  }

  async consultarHistorico(filtros: FilterMovimentacoesDto) {
    const pagina = filtros.pagina ?? 1;
    const limite = filtros.limite ?? 10;

    const [dados, total] = await this.movimentacoesRepository.findHistorico(
      { ...filtros, pagina, limite },
      this.dataSource.manager,
    );

    return { dados, total, pagina, limite };
  }

  async consultarEntradasPorPeriodo(dataInicio: string, dataFim: string) {
    return this.movimentacoesRepository.findEntradasPorPeriodo(
      dataInicio,
      dataFim,
      this.dataSource.manager,
    );
  }

  async consultarLucroBrutoPorMes(ano: number) {
    return this.movimentacoesRepository.findLucroBrutoPorMes(
      ano,
      this.dataSource.manager,
    );
  }
  async consultarRentabilidadePorFornecedor() {
    return this.movimentacoesRepository.findRentabilidadePorFornecedor(
      this.dataSource.manager,
    );
  }
}
