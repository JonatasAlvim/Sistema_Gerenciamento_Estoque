import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Usuarios } from '../../../entities/usuarios.entity';
import { UsuariosContatos } from '../../../entities/UsuariosContatos.entity';
@Injectable()
export class UsuariosRepository {
  constructor(
    @InjectRepository(Usuarios)
    private readonly repository: Repository<Usuarios>,
  ) {}

  findById(id: string): Promise<Usuarios | null> {
    return this.repository.findOne({
      where: { idusuario: id },
      relations: { endereco: { cidade: { estado: true } } },
    });
  }

  findByEmail(email: string): Promise<Usuarios | null> {
    return this.repository
      .createQueryBuilder('usuario')
      .addSelect('usuario.senha_hash')
      .where('usuario.email = :email', { email })
      .getOne();
  }

  findByCpf(cpf: string): Promise<Usuarios | null> {
    return this.repository.findOne({
      where: { cpf },
    });
  }

  create(data: Partial<Usuarios>): Usuarios {
    return this.repository.create(data);
  }

  save(usuario: Usuarios): Promise<Usuarios> {
    return this.repository.save(usuario);
  }

  findPaginado(pagina: number, limite: number) {
    return this.repository.findAndCount({
      relations: { endereco: { cidade: { estado: true } } },
      order: { nome: 'ASC' },
      skip: (pagina - 1) * limite,
      take: limite,
    });
  }

  findContatos(idsUsuarios: string[]) {
    if (idsUsuarios.length === 0) return Promise.resolve([]);

    return this.repository.manager.find(UsuariosContatos, {
      where: { idusuario: In(idsUsuarios) },
      relations: { contato: true },
    });
  }
}
