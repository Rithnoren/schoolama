#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/07f79f4ba7be30ece0e3e4da890ac886a44bfe8b9fada75902d3722c352feb17/contract';
import endContract from '../../snapshots/07f79f4ba7be30ece0e3e4da890ac886a44bfe8b9fada75902d3722c352feb17/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/16f6c7d38928994cf6a33ad7555bea786cbcddb0e4987a8c16f89e0e70679aca/contract';
import startContract from '../../snapshots/16f6c7d38928994cf6a33ad7555bea786cbcddb0e4987a8c16f89e0e70679aca/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('clerkId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_clerkId_key',
        columns: ['clerkId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
