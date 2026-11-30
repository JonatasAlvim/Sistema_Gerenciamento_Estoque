import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

import { AppService } from './app.service';
import { AppController } from './app.controller';

import { CategoriasModule } from './modules/categorias/categorias.module';
import { GeografiaModule } from './modules/geografia/geografia.module';
import { ProdutosModule } from './modules/produtos/produtos.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { AuthModule } from './modules/AuthModule/auth.module';
import { MovimentacoesModule } from './modules/movimentacoes/movimentacoes.module';
import { LocalizacoesModule } from './modules/localizacoes/localizacoes.module';
import { FornecedoresModule } from './modules/fornecedores/fornecedores.module';
import { RecebimentosModule } from './modules/recebimentos/recebimentos.module';
import { EstoqueSaldosModule } from './modules/estoque-saldos/estoque.saldos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal:true,
      envFilePath: '.env',
    }),
   TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
      type: 'postgres',
      host: configService.getOrThrow<string>('DB_HOST'),
      port: Number(configService.getOrThrow<string>('DB_PORT')),
      username: configService.getOrThrow<string>('DB_USERNAME'),
      password: configService.getOrThrow<string>('DB_PASSWORD'),
      database: configService.getOrThrow<string>('DB_DATABASE'),
      schema: configService.getOrThrow<string>('DB_SCHEMA'),

      autoLoadEntities: true,
      synchronize: false,
    }),
  }),

    GeografiaModule,
    CategoriasModule,
    ProdutosModule,
    UsuariosModule,
    AuthModule,
    MovimentacoesModule,
    LocalizacoesModule,
    FornecedoresModule,
    RecebimentosModule,
    EstoqueSaldosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
