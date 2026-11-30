import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Fornecedores } from '../../entities/fornecedores.entity';
import { FornecedoresController } from './fornecedores.controller';
import { FornecedoresService } from './fornecedores.service';
import { FornecedoresRepository } from './repositories/fornecedores.repository';
import { GeografiaModule } from '../geografia/geografia.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Fornecedores]),
    GeografiaModule,
  ],
  controllers: [FornecedoresController],
  providers: [FornecedoresService, FornecedoresRepository],
  exports: [FornecedoresService, FornecedoresRepository],
})
export class FornecedoresModule {}