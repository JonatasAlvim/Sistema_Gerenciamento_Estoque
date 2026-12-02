import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produtos } from '../../../entities/produtos.entity';
@Injectable()
export class ProdutosRepository {
  constructor(
    @InjectRepository(Produtos)
    private readonly repository: Repository<Produtos>,
  ) {}

  findAll(filtros?: {
    nome?: string;
    status?: string;
    precoMin?: number;
    precoMax?: number;
    pagina?: number;
    limite?: number;
  }) {
    const query = this.repository
      .createQueryBuilder('produto')
      .leftJoinAndSelect('produto.categoria', 'categoria')
      .leftJoin('produto.usuario', 'usuario')
      .addSelect(['usuario.idusuario', 'usuario.nome']);

    if (filtros?.nome) {
      query.andWhere('produto.nome ILIKE :nome', {
        nome: `%${filtros.nome}%`,
      });
    }

    if (filtros?.status) {
      query.andWhere('produto.ativo = :ativo', {
        ativo: filtros.status === 'ativo',
      });
    } else {
      query.andWhere('produto.ativo = :ativo', {
        ativo: true,
      });
    }

    if (filtros?.precoMin !== undefined) {
      query.andWhere('produto.preco >= :precoMin', {
        precoMin: filtros.precoMin,
      });
    }

    if (filtros?.precoMax !== undefined) {
      query.andWhere('produto.preco <= :precoMax', {
        precoMax: filtros.precoMax,
      });
    }

    const pagina = filtros?.pagina ?? 1;
    const limite = filtros?.limite ?? 10;

    query
      .orderBy('produto.nome', 'ASC')
      .skip((pagina - 1) * limite)
      .take(limite);

    return query.getManyAndCount();
  }

  findById(id: string): Promise<Produtos | null> {
    return this.repository
      .createQueryBuilder('produto')
      .leftJoinAndSelect('produto.categoria', 'categoria')
      .leftJoin('produto.usuario', 'usuario')
      .addSelect(['usuario.idusuario', 'usuario.nome'])
      .where('produto.idproduto = :id', { id })
      .andWhere('produto.ativo = :ativo', { ativo: true })
      .getOne();
  }

  findByCode(codigo: string): Promise<Produtos | null> {
    return this.repository.findOne({
      where: {
        codigo_produto: codigo,
        ativo: true,
      },
    });
  }

  findByCodeIncludingInactive(codigo: string): Promise<Produtos | null> {
    return this.repository.findOne({
      where: {
        codigo_produto: codigo,
      },
    });
  }

  create(data: Partial<Produtos>): Produtos {
    return this.repository.create(data);
  }

  save(produto: Produtos): Promise<Produtos> {
    return this.repository.save(produto);
  }
}
