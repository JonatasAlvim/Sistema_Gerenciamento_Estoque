import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';

import { Request } from 'express';

import { MovimentacoesService } from './movimentacoes.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';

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
}