import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { LotesService } from './lotes.service';
import { CreateLoteDto } from './dto/create-lote.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('lotes')
export class LotesController {
  constructor(private readonly lotesService: LotesService) {}

  @Get()
  findAll() {
    return this.lotesService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.lotesService.findById(String(id));
  }

  @Post()
  create(@Body() data: CreateLoteDto) {
    return this.lotesService.create(data);
  }
}
