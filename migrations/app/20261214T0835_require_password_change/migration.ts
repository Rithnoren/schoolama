#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4b9e3b16cbfec1c7618f4512e37c9b1fbe7685c856cf6b84f6febdd914f9bf68/contract';
import endContract from '../../snapshots/4b9e3b16cbfec1c7618f4512e37c9b1fbe7685c856cf6b84f6febdd914f9bf68/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/efcf7a6d52c61d5ae7a97eb13402fc349cf9623bf36402dc1896237621427443/contract';
import startContract from '../../snapshots/efcf7a6d52c61d5ae7a97eb13402fc349cf9623bf36402dc1896237621427443/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('mustChangePassword', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
