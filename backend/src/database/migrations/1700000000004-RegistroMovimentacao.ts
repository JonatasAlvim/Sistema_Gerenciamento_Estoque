import { MigrationInterface, QueryRunner } from 'typeorm';

export class RegistroMovimentacao1700000000004 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE movimentacoes_estoque
        ADD COLUMN registrado_em TIMESTAMPTZ NOT NULL DEFAULT now()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE movimentacoes_estoque DROP COLUMN registrado_em`,
    );
  }
}