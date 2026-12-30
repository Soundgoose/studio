import * as migration_20261226_133856_initial from './20261226_133856_initial';
import * as migration_20261230_075709_add_media_objectkey from './20261230_075709_add_media_objectkey';

export const migrations = [
  {
    up: migration_20261226_133856_initial.up,
    down: migration_20261226_133856_initial.down,
    name: '20261226_133856_initial',
  },
  {
    up: migration_20261230_075709_add_media_objectkey.up,
    down: migration_20261230_075709_add_media_objectkey.down,
    name: '20261230_075709_add_media_objectkey'
  },
];
