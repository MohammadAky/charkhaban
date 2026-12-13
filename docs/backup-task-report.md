# Portable CMS backup — 2026-12-14

Created two local portable archives from the current CMS: an owner-only full backup and a scrubbed sharing copy. Both contain the complete database schema/data and all uploaded media, plus a manifest and restore guide. The sharing copy retains 35 products, 2 posts, 3 pages and 32 Media records represented by 321 physical files. Drafts and editorial versions are retained. The original source database was not changed.

## Changed files

- `.gitignore`: excludes `/backups/`.
- `README.md`: points content recipients to restore instead of seed and distinguishes restored schemas from empty installations.
- `package.json`: adds `cms:backup` and `cms:restore` scripts.
- `src/cms/maintenance/content-backup.mjs`: PostgreSQL custom dump/snapshot, separate scratch sanitization, media/checksum manifest and guarded empty-target restore.
- `src/cms/maintenance/run-content-backup.mjs`: CLI arguments and secret-redacted error handling.
- `tests/int/content-backup.int.spec.ts`: seven rejection-boundary tests.
- `docs/backup-restore.md`: Persian owner/recipient workflow, tools and migration caveats. Simple guide drafting used OpenCode with the lower-cost `opencode/deepseek-v4.1-flash-free` model and no real content or secrets attached.
- `docs/content-transfer.md`: links the executable backup workflow.
- `docs/backup-task-report.md`: this report.

Generated local artifacts, deliberately not committed:

- `backups/charkhaban-share-2026-12-14.tar.gz` and `.tar.gz.sha256`.
- `backups/charkhaban-owner-private-2026-12-14.tar.gz` and `.tar.gz.sha256`.
- Matching unpacked bundle folders, each with `database.dump`, `manifest.json`, `RESTORE.md`, and `media/`. Each manifest individually lists every media file and checksum.
- `backups/data-verification.json`: restore comparison results.
- Local ignored test logs and `test-results/backup-restore/` browser screenshots/results.

## Validation

- `pnpm cms:backup --output backups/charkhaban-owner-private-2026-12-14`: passed.
- `pnpm cms:backup --output backups/charkhaban-share-2026-12-14 --scratch-env BACKUP_SCRATCH_DATABASE_URL`: passed against an explicit new empty scratch database.
- `pnpm cms:restore -- --bundle <owner bundle> --database-env RESTORE_DATABASE_URL --media-dir <new owner test media directory>`: passed on a new empty database.
- Equivalent `cms:restore` command for the sharing bundle: passed on a second empty database.
- Ad hoc PostgreSQL verification: every restored table count matches its manifest; all media filenames referenced by the database exist. Public content values match the original across 16 tables. Original and owner restore each retain one user; sharing restore has no users or private submissions/session/job/preference/lock rows. Replaying restore against the populated target is rejected and leaves products unchanged.
- `pnpm lint`: passed, including a final run after tests were added.
- `pnpm tsc --noEmit`: passed, including final run.
- `pnpm test:int`: passed, 49 tests in 12 files, using the dedicated test database.
- `pnpm build` with `NODE_ENV=production`, the restored sharing database, `NEXT_BUILD_DIR=.next-backup-restore` and a separate local URL: passed. Auto-added temporary TypeScript build includes were removed afterward; no tsconfig change is committed.
- Scoped Playwright/Opera verification against the production server using the restored sharing database: 27 checks passed. Ten product pages at 1440px/light and 360px/dark, real first-user admin entry, home page and both articles. Verified status/H1/fa/rtl, expected imported product text, loaded product/gallery images, full-size image GET links, no overflow and no page runtime errors. Media served by the app remained in its existing upload directory; the separately restored file copies were verified byte-for-byte before this check.
- `tar -czf` for both bundles: passed. Each archive was independently extracted to a fresh verification directory; the dump and all 321 media SHA-256 hashes and lengths matched its manifest. Companion SHA-256 files were written for the final archives.
- `git diff --check`: passed.
- `pnpm test:e2e`: complete fixture suite not rerun; the scoped browser checks above used actual restored content.
- `pnpm generate:types`: not rerun; no CMS schema or generated types changed.

## Dependencies

None added, removed or upgraded in the project. The scripts reuse the PostgreSQL driver's installed adapter dependency and Node built-ins. PostgreSQL 17 client programs are an external runtime prerequisite for backup/restore; tar is used for archive packaging. PostgreSQL 17.12 tools were used for this local drill.

## Remaining issues

- No server deployment or Linux-host restore was performed. Production still needs persistent storage, HTTPS, SMTP, admin access policy and scheduled database/media backups.
- This source database has a development `dev` migration marker. The dump preserves its real history; the tool deliberately does not pretend the committed migrations already ran. Current production build/start works from the restored schema. Before future schema upgrades, compare and align the baseline with committed migrations on staging; do not replay initial migrations on this restored schema.
- The sharing copy intentionally omits accounts, private runtime data and internal authorship relations, but retains drafts/history and all uploaded public media. Only the owner-private bundle preserves the original account.
- No `.env` or encryption secret is included in either archive. Keep original secrets separately for any encrypted fields in an owner restore; use new secrets and create a personal first admin account for the sharing restore.
- DB and filesystem have no joint transaction. Pause editorial changes for backups; file hashes detect media changes during capture, while pg_dump uses a consistent exported PostgreSQL snapshot.
- Scratch and verification databases/directories remain for review; they are separate from the source database. Restore refuses populated databases and existing media directories. It is not an in-place production overwrite tool.
