import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  UseGuards
} from '@nestjs/common';

import { LocalizacoesService } from './localizacoes.service';
import { CreateLocalizacaoDto } from './dto/create-localizacao.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('localizacoes')
export class LocalizacoesController {
  constructor(
    private readonly localizacoesService: LocalizacoesService,
  ) {}

  @Get()
  findAll() {
    return this.localizacoesService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.localizacoesService.findById(id);
  }

  @Post()
  create(@Body() data: CreateLocalizacaoDto) {
    return this.localizacoesService.create(data);
  }
}