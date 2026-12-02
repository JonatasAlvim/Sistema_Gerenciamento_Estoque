import { MigrationInterface, QueryRunner } from 'typeorm';

export class PrecoValidadeProduto1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE produtos
        ADD COLUMN preco NUMERIC(10,2) NOT NULL DEFAULT 0,
        ADD COLUMN data_validade DATE NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE produtos
        DROP COLUMN data_validade,
        DROP COLUMN preco
    `);
  }
}
