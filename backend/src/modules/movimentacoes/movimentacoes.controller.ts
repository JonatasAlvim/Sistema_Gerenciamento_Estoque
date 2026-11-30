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
}