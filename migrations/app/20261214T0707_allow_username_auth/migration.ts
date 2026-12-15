#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/07f79f4ba7be30ece0e3e4da890ac886a44bfe8b9fada75902d3722c352feb17/contract';
import startContract from '../../snapshots/07f79f4ba7be30ece0e3e4da890ac886a44bfe8b9fada75902d3722c352feb17/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/efcf7a6d52c61d5ae7a97eb13402fc349cf9623bf36402dc1896237621427443/contract';
import endContract from '../../snapshots/efcf7a6d52c61d5ae7a97eb13402fc349cf9623bf36402dc1896237621427443/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('username', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'users', column: 'email' }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_username_key',
        columns: ['username'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
