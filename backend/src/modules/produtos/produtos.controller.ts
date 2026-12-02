import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Patch,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { Request } from 'express';

import { ProdutosService } from './produtos.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { JwtAuthGuard } from '../AuthModule/guards/jwt-auth.guard';

import { UpdateProdutoDto } from './dto/update-produto.dto';

import { FindProdutosQueryDto } from './dto/find-produtos-query.dto';
interface AuthenticatedRequest extends Request {
  user: {
    idusuario: string;
    email: string;
  };
}

@UseGuards(JwtAuthGuard)
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  @Get()
  findAll(@Query() filtros: FindProdutosQueryDto) {
    return this.produtosService.findAll(filtros);
  }

  @Get('codigo/:codigo')
  findByCode(@Param('codigo') codigo: string) {
    return this.produtosService.findByCode(codigo);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.findById(String(id));
  }

  @Get(':id/nutricional')
  findNutricional(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.findNutricional(String(id));
  }

  @Post()
  create(
    @Body() createProdutoDto: CreateProdutoDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.produtosService.create(
      createProdutoDto,
      request.user.idusuario,
    );
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProdutoDto: UpdateProdutoDto,
  ) {
    return this.produtosService.update(String(id), updateProdutoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.remove(String(id));
  }
}
