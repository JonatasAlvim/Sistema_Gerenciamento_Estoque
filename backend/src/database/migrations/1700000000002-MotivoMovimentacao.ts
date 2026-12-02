import { MigrationInterface, QueryRunner } from 'typeorm';

export class MotivoMovimentacao1700000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE movimentacoes_estoque
        ADD COLUMN motivo VARCHAR(30) NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE movimentacoes_estoque DROP COLUMN motivo
    `);
  }
}