import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Recebimentos } from '../../entities/recebimentos.entity';
import { RecebimentosItens } from '../../entities/recebimentosItens.entity';

import { RecebimentosController } from './recebimentos.controller';
import { RecebimentosService } from './recebimentos.service';
import { RecebimentosRepository } from './repositories/recebimentos.repository';

import { FornecedoresModule } from '../fornecedores/fornecedores.module';
import { LotesModule } from '../lotes/lotes.module';
import { AuthModule } from '../AuthModule/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Recebimentos, RecebimentosItens]),
    FornecedoresModule,
    LotesModule,
    AuthModule,
  ],
  controllers: [RecebimentosController],
  providers: [RecebimentosService, RecebimentosRepository],
  exports: [RecebimentosService],
})
export class RecebimentosModule {}