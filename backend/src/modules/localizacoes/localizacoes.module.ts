import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Localizacoes } from '../../entities/localizacoes.entity';
import { LocalizacoesController } from './localizacoes.controller';
import { LocalizacoesService } from './localizacoes.service';
import { LocalizacoesRepository } from './repositories/localizacoes.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Localizacoes])],
  controllers: [LocalizacoesController],
  providers: [LocalizacoesService, LocalizacoesRepository],
  exports: [LocalizacoesService],
})
export class LocalizacoesModule {}