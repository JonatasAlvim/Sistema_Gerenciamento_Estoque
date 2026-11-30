import { Injectable } from '@nestjs/common';
import { EstoqueSaldosRepository } from './repositories/estoque-saldos.repository';

@Injectable()
export class EstoqueSaldosService {
  constructor(
    private readonly estoqueSaldosRepository: EstoqueSaldosRepository,
  ) {}

  async findAll() {
    return this.estoqueSaldosRepository.findAll();
  }

  async findByProduto(idproduto: string) {
    return this.estoqueSaldosRepository.findByProduto(idproduto);
  }

  async findEstoqueCritico() {
    return this.estoqueSaldosRepository.findEstoqueCritico();
  }

  async findProdutosProximosVencimento() {
  return this.estoqueSaldosRepository.findProdutosProximosVencimento();
 }
}