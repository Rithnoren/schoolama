#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/4b9e3b16cbfec1c7618f4512e37c9b1fbe7685c856cf6b84f6febdd914f9bf68/contract';
import startContract from '../../snapshots/4b9e3b16cbfec1c7618f4512e37c9b1fbe7685c856cf6b84f6febdd914f9bf68/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5ef3b43e235fa1b463de3ff9a1825c115c051809838c97122ec0dad90b879e78/contract';
import endContract from '../../snapshots/5ef3b43e235fa1b463de3ff9a1825c115c051809838c97122ec0dad90b879e78/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'parents',
        column: col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'parents',
        column: col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'teachers',
        column: col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'teachers',
        column: col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
