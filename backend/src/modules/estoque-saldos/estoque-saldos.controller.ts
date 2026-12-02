import { Controller, Get, Param, ParseIntPipe, UseGuards, } from '@nestjs/common';
import { EstoqueSaldosService } from './estoque-saldos.service';

import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('estoque-saldos')
export class EstoqueSaldosController {
  constructor(private readonly estoqueSaldosService: EstoqueSaldosService) {}

  @Get()
  findAll() {
    return this.estoqueSaldosService.findAll();
  }

  @Get('criticos')
  findEstoqueCritico() {
    return this.estoqueSaldosService.findEstoqueCritico();
  }

  @Get('produto/:id')
  findByProduto(@Param('id', ParseIntPipe) id: number) {
    return this.estoqueSaldosService.findByProduto(String(id));
  }

  @Get('proximos-vencimento')
  findProdutosProximosVencimento() {
    return this.estoqueSaldosService.findProdutosProximosVencimento();
  }
}
