import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { DataSource, EntityManager } from 'typeorm';
import { UsuariosRepository } from './repositories/usuarios.repository';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { Usuarios } from '../../entities/usuarios.entity';
import { Endereco } from '../../entities/endereco.entity';
import { Cidade } from '../../entities/cidade.entity';
import { Contatos } from '../../entities/contatos.entity';
import { UsuariosContatos } from '../../entities/UsuariosContatos.entity';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly usuariosRepository: UsuariosRepository,
  ) {}

  async findAll(pagina: number, limite: number) {
    const [usuarios, total] = await this.usuariosRepository.findPaginado(
      pagina,
      limite,
    );
    const contatos = await this.usuariosRepository.findContatos(
      usuarios.map((u) => u.idusuario),
    );

    const dados = usuarios.map((usuario) => ({
      ...usuario,
      contato: contatos.find((c) => c.idusuario === usuario.idusuario)?.contato,
    }));

    return { dados, total, pagina, limite };
  }

  async create(dto: CreateUsuarioDto) {
    const { senha, endereco, contato, ...dados } = dto;

    if (await this.usuariosRepository.findByEmail(dados.email)) {
      throw new ConflictException('E-mail já cadastrado.');
    }

    if (await this.usuariosRepository.findByCpf(dados.cpf)) {
      throw new ConflictException('CPF já cadastrado.');
    }

    const senha_hash = await bcrypt.hash(senha, 10);

    return this.dataSource.transaction(async (manager) => {
      await this.validarCidade(endereco.idcidade, manager);

      const { idcidade, ...dadosEndereco } = endereco;
      const novoEndereco = await manager.save(Endereco, {
        ...dadosEndereco,
        cidade: { idcidade },
      });

      const usuario = await manager.save(Usuarios, {
        ...dados,
        senha_hash,
        endereco: { idendereco: novoEndereco.idendereco },
      });

      const novoContato = await manager.save(Contatos, { ...contato });

      await manager.insert(UsuariosContatos, {
        idusuario: usuario.idusuario,
        idcontato: novoContato.idcontato,
      });

      return {
        idusuario: usuario.idusuario,
        nome: dados.nome,
        email: dados.email,
      };
    });
  }

  async update(id: string, dto: UpdateUsuarioDto) {
    const usuario = await this.usuariosRepository.findById(id);

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const { endereco, contato, nome, email } = dto;

    if (email && email !== usuario.email) {
      if (await this.usuariosRepository.findByEmail(email)) {
        throw new ConflictException('E-mail já cadastrado.');
      }
    }

    await this.dataSource.transaction(async (manager) => {
      if (nome || email) {
        await manager.update(Usuarios, id, { nome, email });
      }

      if (endereco) {
        await this.validarCidade(endereco.idcidade, manager);
        const { idcidade, ...dadosEndereco } = endereco;
        await manager.update(Endereco, usuario.endereco.idendereco, {
          ...dadosEndereco,
          cidade: { idcidade },
        });
      }

      if (contato) {
        const vinculo = await manager.findOneBy(UsuariosContatos, {
          idusuario: id,
        });

        if (vinculo) {
          await manager.update(Contatos, vinculo.idcontato, { ...contato });
        } else {
          const novo = await manager.save(Contatos, { ...contato });
          await manager.insert(UsuariosContatos, {
            idusuario: id,
            idcontato: novo.idcontato,
          });
        }
      }
    });

    return { mensagem: 'Usuário atualizado.' };
  }

  private async validarCidade(idcidade: number, manager: EntityManager) {
    if (!(await manager.findOneBy(Cidade, { idcidade }))) {
      throw new NotFoundException('Cidade não encontrada.');
    }
  }
}
