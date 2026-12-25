import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" ALTER COLUMN "canonical_origin" SET DEFAULT 'https://charkhaban.com';
    UPDATE "site_settings"
    SET "canonical_origin" = 'https://charkhaban.com'
    WHERE trim("canonical_origin") ~* '^(https?://)?(www[.])?charkhab[.](com|ir)([/?#]|$)';
  `)

  // Keep the path and query, and leave external canonicals and relative links alone.
  const oldOrigin = '^https?://(www[.])?charkhab[.](com|ir)(?=[/?#]|$)'
  for (const collection of ['pages', 'posts', 'products', 'product_categories', 'projects']) {
    for (const [table, column] of [
      [collection, 'meta_canonical'],
      [`_${collection}_v`, 'version_meta_canonical'],
    ]) {
      const field = sql.identifier(column)
      await db.execute(sql`
        UPDATE ${sql.identifier(table)}
        SET ${field} = regexp_replace(trim(${field}), ${oldOrigin}, 'https://charkhaban.com', 'i')
        WHERE trim(${field}) ~* ${oldOrigin}
      `)
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Revert the schema default only. Existing links may have been edited since the upgrade.
  await db.execute(sql`
    ALTER TABLE "site_settings" ALTER COLUMN "canonical_origin" SET DEFAULT 'https://charkhab.com';
  `)
}
