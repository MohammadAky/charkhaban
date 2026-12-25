import * as migration_20261212_152823_initial_release from './20261212_152823_initial_release';
import * as migration_20261213_175835_backend_seo_indexability from './20261213_175835_backend_seo_indexability';
import * as migration_20261225_110750_correct_site_domain from './20261225_110750_correct_site_domain';

export const migrations = [
  {
    up: migration_20261212_152823_initial_release.up,
    down: migration_20261212_152823_initial_release.down,
    name: '20261212_152823_initial_release',
  },
  {
    up: migration_20261213_175835_backend_seo_indexability.up,
    down: migration_20261213_175835_backend_seo_indexability.down,
    name: '20261213_175835_backend_seo_indexability',
  },
  {
    up: migration_20261225_110750_correct_site_domain.up,
    down: migration_20261225_110750_correct_site_domain.down,
    name: '20261225_110750_correct_site_domain'
  },
];
