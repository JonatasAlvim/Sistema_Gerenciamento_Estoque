import {
  Controller,
  Get,
  Param,
  Post,
  Body,
} from '@nestjs/common';

import { LotesService } from './lotes.service';
import { CreateLoteDto } from './dto/create-lote.dto';

@Controller('lotes')
export class LotesController {
  constructor(
    private readonly lotesService: LotesService,
  ) {}

  @Get()
  findAll() {
    return this.lotesService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.lotesService.findById(id);
  }

  @Post()
  create(@Body() data: CreateLoteDto) {
    return this.lotesService.create(data);
  }
}