import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MovimentacoesEstoque } from '../../entities/movimentacoesEstoque.entity';
import { EstoqueSaldos } from '../../entities/estoque_saldos.entity';
import { RecebimentosItens } from '../../entities/recebimentosItens.entity';
import { Usuarios } from '../../entities/usuarios.entity';
import { Recebimentos } from '../../entities/recebimentos.entity';
import { Fornecedores } from '../../entities/fornecedores.entity';
import { Lotes } from '../../entities/lotes.entity';
import { Localizacoes } from '../../entities/localizacoes.entity';
import { MovimentacoesService } from './movimentacoes.service';
import { MovimentacoesRepository } from './repositories/movimentacoes.repository';

import { AuthModule } from '../AuthModule/auth.module';
import { MovimentacoesController } from './movimentacoes.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MovimentacoesEstoque,
      EstoqueSaldos,
      RecebimentosItens,
      Recebimentos,
      Fornecedores,
      Lotes,
      Localizacoes,
      Usuarios,
    ]),
    AuthModule,
  ],
  providers: [
    MovimentacoesService,
    MovimentacoesRepository,
  ],
  controllers: [MovimentacoesController],
})
export class MovimentacoesModule {}