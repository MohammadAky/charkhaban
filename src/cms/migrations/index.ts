import * as migration_20261212_152823_initial_release from './20261212_152823_initial_release';
import * as migration_20261213_175835_backend_seo_indexability from './20261213_175835_backend_seo_indexability';

export const migrations = [
  {
    up: migration_20261212_152823_initial_release.up,
    down: migration_20261212_152823_initial_release.down,
    name: '20261212_152823_initial_release',
  },
  {
    up: migration_20261213_175835_backend_seo_indexability.up,
    down: migration_20261213_175835_backend_seo_indexability.down,
    name: '20261213_175835_backend_seo_indexability'
  },
];
