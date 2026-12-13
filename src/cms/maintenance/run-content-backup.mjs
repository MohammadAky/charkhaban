import { parseArgs } from 'node:util'
import { createContentBackup, restoreContentBackup } from './content-backup.mjs'

try {
  const args = process.argv.slice(2)
  const separator = args.indexOf('--')
  if (separator >= 0) args.splice(separator, 1)
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      output: { type: 'string' }, bundle: { type: 'string' },
      'database-env': { type: 'string' }, 'scratch-env': { type: 'string' }, 'media-dir': { type: 'string' },
    },
  })
  const command = positionals.filter(value => value !== '--')[0]
  if (command === 'backup' && values.output) {
    await createContentBackup({ directory: values.output, databaseVariable: values['database-env'] || 'DATABASE_URL', scratchVariable: values['scratch-env'] })
  } else if (command === 'restore' && values.bundle && values['database-env'] && values['media-dir']) {
    await restoreContentBackup({ directory: values.bundle, databaseVariable: values['database-env'], mediaDirectory: values['media-dir'] })
  } else throw new Error('Usage: cms:backup --output <new directory> [--scratch-env <empty database variable>], or cms:restore --bundle <directory> --database-env <target variable> --media-dir <new directory>.')
} catch (error) {
  // Driver/tool errors can include connection details. Redact configured secrets.
  let message = error instanceof Error ? error.message : 'Backup operation failed.'
  for (const [name, value] of Object.entries(process.env)) {
    if (/SECRET|PASSWORD|DATABASE_URL/.test(name) && value) {
      message = message.replaceAll(value, '[redacted]')
      if (value.startsWith('postgres')) {
        try { const password = decodeURIComponent(new URL(value).password); if (password) message = message.replaceAll(password, '[redacted]') } catch { /* not a URL */ }
      }
    }
  }
  console.error(message)
  process.exitCode = 1
}
