import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstoqueSaldos } from '../../entities/estoque_saldos.entity';
import { EstoqueSaldosController } from './estoque-saldos.controller';
import { EstoqueSaldosService } from './estoque-saldos.service';
import { EstoqueSaldosRepository } from './repositories/estoque-saldos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([EstoqueSaldos])],
  controllers: [EstoqueSaldosController],
  providers: [EstoqueSaldosService, EstoqueSaldosRepository],
  exports: [EstoqueSaldosService, EstoqueSaldosRepository],
})
export class EstoqueSaldosModule {}