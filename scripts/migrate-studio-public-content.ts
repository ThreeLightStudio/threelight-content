import path from 'node:path'
import { localIsoTimestamp, parseFlags, requireFlag, contentRoot } from './lib/content'
import { migrateStudioPublicContent } from './lib/studio-public-content'

const main = () => {
  const flags = parseFlags(process.argv.slice(2))
  const studioRoot = path.resolve(process.cwd(), requireFlag(flags, 'studio-root'))
  const mode = requireFlag(flags, 'mode')
  if (mode !== 'write' && mode !== 'check' && mode !== 'reconcile') {
    throw new Error('--mode must be write, check, or reconcile.')
  }
  const result = migrateStudioPublicContent({
    studioRoot,
    contentDirectory: contentRoot(),
    allowNewProjectIds: mode === 'write',
    reconcileExistingAtlas: mode === 'reconcile',
    now: localIsoTimestamp(),
  })
  if (mode === 'write') {
    console.log(
      `content:migrate-studio wrote ${result.created.length} document(s); ${result.checked.length} matched; ${result.curated.length} approved curated document(s).`,
    )
    return
  }
  if (mode === 'reconcile') {
    console.log(
      `content:migrate-studio reconciled ${result.reconciled.length} Atlas document(s); ${result.checked.length} matched; ${result.curated.length} approved curated document(s).`,
    )
    return
  }
  console.log(
    `content:migrate-studio check passed: ${result.checked.length} document(s) match Studio sources; ${result.curated.length} approved curated document(s).`,
  )
}

try {
  main()
} catch (error) {
  console.error(`content:migrate-studio failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
