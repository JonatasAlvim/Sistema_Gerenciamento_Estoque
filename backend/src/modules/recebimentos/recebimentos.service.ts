import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

import { RecebimentosRepository } from './repositories/recebimentos.repository';
import { CreateRecebimentoDto } from './dto/create-recebimento.dto';
import { FornecedoresRepository } from '../fornecedores/repositories/fornecedores.repository';
import { LotesRepository } from '../lotes/repositories/lotes.repository';
import { RecebimentosItens } from '../../entities/recebimentosItens.entity';

@Injectable()
export class RecebimentosService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly recebimentosRepository: RecebimentosRepository,
    private readonly fornecedoresRepository: FornecedoresRepository,
    private readonly lotesRepository: LotesRepository,
  ) {}

  async findAll() {
    return this.recebimentosRepository.findAll();
  }

  async findById(id: string) {
    const recebimento = await this.recebimentosRepository.findById(id);

    if (!recebimento) {
      throw new NotFoundException('Recebimento não encontrado.');
    }

    const itens = await this.dataSource.getRepository(RecebimentosItens).find({
      where: {
        recebimento: { idrecebimento: id },
      },
      relations: {
        lote: {
          produto: true,
        },
      },
    });

    return {
      ...recebimento,
      itens,
    };
  }

  async consultarHistoricoCustosPorFornecedor(idfornecedor: number) {
    const fornecedor = await this.fornecedoresRepository.findById(idfornecedor);

    if (!fornecedor) {
      throw new NotFoundException('Fornecedor não encontrado.');
    }

    return this.recebimentosRepository.findHistoricoCustosPorFornecedor(
      idfornecedor,
    );
  }

  async create(data: CreateRecebimentoDto, idusuario: string) {
    const fornecedor = await this.fornecedoresRepository.findById(
      Number(data.idfornecedor),
    );

    if (!fornecedor || !fornecedor.ativo) {
      throw new NotFoundException('Fornecedor não encontrado ou inativo.');
    }

    return this.dataSource.transaction(async (manager) => {
      const recebimento = await this.recebimentosRepository.createRecebimento(
        fornecedor.idfornecedor,
        idusuario,
        manager,
      );

      const itens = [];

      for (const item of data.itens) {
        const lote = await this.lotesRepository.findByIdWithManager(
          item.idlote,
          manager,
        );

        if (!lote) {
          throw new NotFoundException(`Lote ${item.idlote} não encontrado.`);
        }

        const esperada = Number(item.quantidade_esperada);
        const recebida = Number(item.quantidade_recebida);

        if (recebida > esperada) {
          throw new BadRequestException(
            'A quantidade recebida não pode ser maior que a esperada.',
          );
        }

        itens.push({
          recebimento,
          lote,
          quantidade_esperada: item.quantidade_esperada,
          quantidade_recebida: item.quantidade_recebida,
          preco_custo: item.preco_custo,
          preco_venda: item.preco_venda,
        });
      }

      await this.recebimentosRepository.createItens(itens, manager);

      const recebimentoSalvo = await this.recebimentosRepository.findById(
        recebimento.idrecebimento,
        manager,
      );

      const itensSalvos =
        await this.recebimentosRepository.findItensByRecebimento(
          recebimento.idrecebimento,
          manager,
        );

      return {
        ...recebimentoSalvo,
        itens: itensSalvos,
      };
    });
  }
  async findItensByProduto(idproduto: number) {
    return this.recebimentosRepository.findItensByProduto(String(idproduto));
  }
}
