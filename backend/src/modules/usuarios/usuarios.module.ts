import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Usuarios } from '../../entities/usuarios.entity';
import { UsuariosRepository } from './repositories/usuarios.repository';
import { UsuariosService } from './usuarios.service';
import { UsuariosController } from './usuarios.controller';
import { GeografiaModule } from '../geografia/geografia.module';
import { Contatos } from '../../entities/contatos.entity';
import { UsuariosContatos } from '../../entities/UsuariosContatos.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuarios, Contatos, UsuariosContatos]),
    GeografiaModule,
  ],
  providers: [UsuariosRepository, UsuariosService],
  exports: [UsuariosRepository, UsuariosService],
  controllers: [UsuariosController],
})
export class UsuariosModule {}
