import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { QueryFailedError } from 'typeorm';

import { LotesRepository } from './repositories/lotes.repository';
import { CreateLoteDto } from './dto/create-lote.dto';
import { ProdutosRepository } from '../produtos/repositories/produtos.repository';

@Injectable()
export class LotesService {
  constructor(
    private readonly lotesRepository: LotesRepository,
    private readonly produtosRepository: ProdutosRepository,
  ) {}

  async findAll() {
    return this.lotesRepository.findAll();
  }

  async findById(id: string) {
    const lote = await this.lotesRepository.findById(id);

    if (!lote) {
      throw new NotFoundException('Lote não encontrado.');
    }

    return lote;
  }

  async create(data: CreateLoteDto) {
    const produto = await this.produtosRepository.findById(data.idproduto);

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    const loteExistente = await this.lotesRepository.findByProdutoENumero(
      data.idproduto,
      data.numero_lote,
    );

    if (loteExistente) {
      throw new ConflictException('Esse número de lote já existe para o produto.');
    }

    try {
      return await this.lotesRepository.create({
        numero_lote: data.numero_lote,
        data_validade: data.data_validade
          ? new Date(data.data_validade)
          : null,
        produto,
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).driverError?.code === '23505'
      ) {
        throw new ConflictException('Esse número de lote já existe para o produto.');
      }

      throw error;
    }
  }
}