import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Lotes } from '../../entities/lotes.entity';
import { ProdutosModule } from '../produtos/produtos.module';

import { LotesController } from './lotes.controller';
import { LotesService } from './lotes.service';
import { LotesRepository } from './repositories/lotes.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lotes]),
    ProdutosModule,
  ],
  controllers: [LotesController],
  providers: [LotesService, LotesRepository],
  exports: [LotesService, LotesRepository],
})
export class LotesModule {}