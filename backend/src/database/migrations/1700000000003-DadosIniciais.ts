import { MigrationInterface, QueryRunner } from 'typeorm';
import { readFileSync } from 'fs';
import { join } from 'path';

export class DadosIniciais1700000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const paises = await queryRunner.query(`SELECT 1 FROM pais LIMIT 1`);

    if (paises.length === 0) {
      const caminho = join(
        process.cwd(),
        '..',
        'database',
        'script_sql',
        'Dados_ibge.sql',
      );
      await queryRunner.query(readFileSync(caminho, 'utf8'));
    }

    await queryRunner.query(`
      INSERT INTO categorias (nome)
      VALUES ('Laticínios'), ('Bebidas'), ('Carnes'), ('Hortifrúti'), ('Mercearia')
      ON CONFLICT (nome) DO NOTHING
    `);

    await queryRunner.query(`
      INSERT INTO localizacoes (corredor, prateleira, secao)
      VALUES ('A', '1', 'Secos'), ('B', '1', 'Bebidas'), ('C', '1', 'Frios')
      ON CONFLICT (corredor, prateleira, secao) DO NOTHING
    `);

    const fornecedores = await queryRunner.query(
      `SELECT 1 FROM fornecedores LIMIT 1`,
    );

    if (fornecedores.length === 0) {
      await queryRunner.query(`
        WITH novo AS (
          INSERT INTO endereco (logradouro, numero, bairro, cep, idcidade)
          SELECT 'Rua de Exemplo', '100', 'Centro', '00000-000', idcidade
          FROM cidade ORDER BY idcidade LIMIT 1
          RETURNING idendereco
        )
        INSERT INTO fornecedores (razao_social, tipo_pessoa, cnpj, idendereco)
        SELECT 'Fornecedor de Exemplo', 'PJ', '00000000000000', idendereco FROM novo
      `);
    }
  }

  public async down(): Promise<void> {}
}
