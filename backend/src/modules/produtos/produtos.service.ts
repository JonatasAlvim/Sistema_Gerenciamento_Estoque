import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { CreateProdutoDto } from './dto/create-produto.dto';

import { ProdutosRepository } from './repositories/produtos.repository';
import { CategoriasRepository } from '../categorias/repositories/categorias.repository';
import { UsuariosRepository } from '../usuarios/repositories/usuarios.repository';

import { UpdateProdutoDto } from './dto/update-produto.dto';
import { FindProdutosQueryDto } from './dto/find-produtos-query.dto';

@Injectable()
export class ProdutosService {
  constructor(
    private readonly produtosRepository: ProdutosRepository,
    private readonly categoriasRepository: CategoriasRepository,
    private readonly usuariosRepository: UsuariosRepository,
  ) {}

  async findAll(filtros: FindProdutosQueryDto) {
    if (
      filtros.precoMin !== undefined &&
      filtros.precoMax !== undefined &&
      filtros.precoMin > filtros.precoMax
    ) {
      throw new BadRequestException(
        'O preço mínimo não pode ser maior que o preço máximo.',
      );
    }

    const pagina = filtros.pagina ?? 1;
    const limite = filtros.limite ?? 10;

    const [dados, total] = await this.produtosRepository.findAll({
      ...filtros,
      pagina,
      limite,
    });

    return { dados, total, pagina, limite };
  }

  async findById(id: string) {
    const produto = await this.produtosRepository.findById(id);

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }

  async findByCode(codigo: string) {
    const produto = await this.produtosRepository.findByCode(codigo);

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }

  findNutricional(id: string) {
    return this.produtosRepository.findNutricional(id);
  }

  async create(createProdutoDto: CreateProdutoDto, idusuario: string) {
    const { codigo_produto, idcategoria, nutricional, ...dadosProduto } = createProdutoDto;

    const produtoExistente =
      await this.produtosRepository.findByCodeIncludingInactive(codigo_produto);

    if (produtoExistente) {
      throw new ConflictException('Código de produto já cadastrado.');
    }

    const categoria = await this.categoriasRepository.findById(idcategoria);

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    const usuario = await this.usuariosRepository.findById(idusuario);

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const produto = this.produtosRepository.create({
      ...dadosProduto,
      codigo_produto,
      estoque_minimo: String(dadosProduto.estoque_minimo ?? 0),
      preco: String(dadosProduto.preco),
      categoria,
      usuario,
    });

    const produtoSalvo = await this.produtosRepository.save(produto, nutricional);

    return this.produtosRepository.findById(produtoSalvo.idproduto);
  }

  async update(id: string, updateProdutoDto: UpdateProdutoDto) {
    const produto = await this.findById(id);

    const {
      codigo_produto,
      idcategoria,
      estoque_minimo,
      preco,
      nutricional,
      ...dadosProduto
    } = updateProdutoDto;

    if (codigo_produto && codigo_produto !== produto.codigo_produto) {
      const produtoExistente =
        await this.produtosRepository.findByCodeIncludingInactive(
          codigo_produto,
        );

      if (produtoExistente) {
        throw new ConflictException('Código de produto já cadastrado.');
      }

      produto.codigo_produto = codigo_produto;
    }

    if (idcategoria !== undefined) {
      const categoria = await this.categoriasRepository.findById(idcategoria);

      if (!categoria) {
        throw new NotFoundException('Categoria não encontrada.');
      }

      produto.categoria = categoria;
    }

    Object.assign(produto, dadosProduto);

    if (estoque_minimo !== undefined) {
      produto.estoque_minimo = String(estoque_minimo);
    }

    if (preco !== undefined) {
      produto.preco = String(preco);
    }

    return this.produtosRepository.save(produto, nutricional);
  }

  async remove(id: string) {
    const produto = await this.findById(id);

    produto.ativo = false;

    return this.produtosRepository.save(produto);
  }
}
