import * as migration_20261212_152823_initial_release from './20261212_152823_initial_release';

export const migrations = [
  {
    up: migration_20261212_152823_initial_release.up,
    down: migration_20261212_152823_initial_release.down,
    name: '20261212_152823_initial_release'
  },
];
