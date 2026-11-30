import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { QueryFailedError } from 'typeorm';

import { FornecedoresRepository } from './repositories/fornecedores.repository';
import { EnderecoRepository } from '../geografia/endereco/repositories/endereco.repository';
import { CreateFornecedorDto } from './dto/create-fornecedor.dto';

@Injectable()
export class FornecedoresService {
  constructor(
    private readonly fornecedoresRepository: FornecedoresRepository,
    private readonly enderecoRepository: EnderecoRepository,
  ) {}

  async findAll() {
    return this.fornecedoresRepository.findAll();
  }

  async findById(id: number) {
    const fornecedor = await this.fornecedoresRepository.findById(id);

    if (!fornecedor) {
      throw new NotFoundException('Fornecedor não encontrado.');
    }

    return fornecedor;
  }

  async create(data: CreateFornecedorDto) {
    const endereco = await this.enderecoRepository.findById(
      String(data.idendereco),
    );

    if (!endereco) {
      throw new NotFoundException('Endereço não encontrado.');
    }

    if (data.tipo_pessoa === 'PF') {
      if (!data.cpf || data.cnpj) {
        throw new BadRequestException('Informe somente o CPF para pessoa física.');
      }

      const cpfExistente = await this.fornecedoresRepository.findByCpf(data.cpf);

      if (cpfExistente) {
        throw new ConflictException('CPF já cadastrado.');
      }
    }

    if (data.tipo_pessoa === 'PJ') {
      if (!data.cnpj || data.cpf) {
        throw new BadRequestException('Informe somente o CNPJ para pessoa jurídica.');
      }

      const cnpjExistente = await this.fornecedoresRepository.findByCnpj(data.cnpj);

      if (cnpjExistente) {
        throw new ConflictException('CNPJ já cadastrado.');
      }
    }

    const { idendereco, ...dadosFornecedor } = data;

    try {
      return await this.fornecedoresRepository.create({
        ...dadosFornecedor,
        endereco,
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).driverError?.code === '23505'
      ) {
        throw new ConflictException('CPF ou CNPJ já cadastrado.');
      }

      throw error;
    }
  }
}