import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Query,
} from '@nestjs/common';

import { Request } from 'express';

import { MovimentacoesService } from './movimentacoes.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';
import { FilterMovimentacoesDto } from './dto/filter-movimentacoes.dto';

@Controller('movimentacoes')
@UseGuards(JwtAuthGuard)
export class MovimentacoesController {
  constructor(
    private readonly movimentacoesService: MovimentacoesService,
  ) {}

  @Post()
  registrar(
    @Body() dto: CreateMovimentacaoDto,
    @Req() request: Request & {
      user: { idusuario: string };
    },
  ) {
    return this.movimentacoesService.registrarMovimentacao(
      dto,
      request.user.idusuario,
    );
  }

  @Get()
  consultarHistorico(
  @Query() filtros: FilterMovimentacoesDto,
 ) {
  return this.movimentacoesService.consultarHistorico(filtros);
 }

 @Get('relatorio/entradas')
  consultarEntradasPorPeriodo(
  @Query('dataInicio') dataInicio: string,
  @Query('dataFim') dataFim: string,
  ) {
  return this.movimentacoesService.consultarEntradasPorPeriodo(
    dataInicio,
    dataFim,
  );
 }

 @Get('relatorio/lucro-mensal')
 consultarLucroBrutoPorMes(
  @Query('ano') ano: string,
  ) {
  return this.movimentacoesService.consultarLucroBrutoPorMes(
    Number(ano),
  );
 }

 @Get('relatorio/rentabilidade-fornecedor')
  consultarRentabilidadePorFornecedor() {
  return this.movimentacoesService.consultarRentabilidadePorFornecedor();
 }
}