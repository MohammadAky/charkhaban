#!/bin/sh
set -eu
umask 077
cd /srv/charkhaban/app
exec /usr/local/bin/pnpm cms:backup --output "/srv/charkhaban/backups/scheduled-$(date -u +%Y%m%dT%H%M%SZ)"
