import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Fornecedores } from '../../../entities/fornecedores.entity';
import { CreateFornecedorDto } from '../dto/create-fornecedor.dto';

@Injectable()
export class FornecedoresRepository {
  constructor(
    @InjectRepository(Fornecedores)
    private readonly repository: Repository<Fornecedores>,
  ) {}

  async findAll(): Promise<Fornecedores[]> {
    return this.repository.find({
      relations: {
        endereco: true,
      },
      order: {
        idfornecedor: 'ASC',
      },
    });
  }

  async findById(id: number): Promise<Fornecedores | null> {
    return this.repository.findOne({
      where: { idfornecedor: id },
      relations: {
        endereco: true,
      },
    });
  }

  async findByCpf(cpf: string): Promise<Fornecedores | null> {
    return this.repository.findOne({
      where: { cpf },
    });
  }

  async findByCnpj(cnpj: string): Promise<Fornecedores | null> {
    return this.repository.findOne({
      where: { cnpj },
    });
  }

  async create(data: Partial<Fornecedores>): Promise<Fornecedores> {
    const fornecedor = this.repository.create(data);
    return this.repository.save(fornecedor);
  }
}