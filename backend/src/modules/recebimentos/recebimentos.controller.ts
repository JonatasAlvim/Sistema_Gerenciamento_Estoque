import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { Request } from 'express';

import { RecebimentosService } from './recebimentos.service';
import { CreateRecebimentoDto } from './dto/create-recebimento.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';

@Controller('recebimentos')
@UseGuards(JwtAuthGuard)
export class RecebimentosController {
  constructor(private readonly recebimentosService: RecebimentosService) {}

  @Get()
  findAll() {
    return this.recebimentosService.findAll();
  }

  @Get('fornecedor/:idfornecedor/historico-custos')
  consultarHistoricoCustosPorFornecedor(
    @Param('idfornecedor', ParseIntPipe) idfornecedor: number,
  ) {
    return this.recebimentosService.consultarHistoricoCustosPorFornecedor(
      idfornecedor,
    );
  }

  @Get('itens/produto/:idproduto')
  findItensByProduto(@Param('idproduto', ParseIntPipe) idproduto: number) {
    return this.recebimentosService.findItensByProduto(idproduto);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.recebimentosService.findById(String(id));
  }

  @Post()
  create(
    @Body() data: CreateRecebimentoDto,
    @Req() request: Request & { user: { idusuario: string } },
  ) {
    return this.recebimentosService.create(data, request.user.idusuario);
  }
}
