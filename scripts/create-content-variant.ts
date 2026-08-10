import fs from 'node:fs'
import path from 'node:path'
import {
  canonicalFilename,
  formatCanonicalDocument,
  isLanguage,
  isSlug,
  isType,
  localIsoTimestamp,
  optionalFlag,
  parseCanonicalDocument,
  parseFlags,
  relativeToWorkspace,
  requireFlag,
  resolveContentFile,
} from './lib/content'

const localeSpecificFields = new Set([
  'language',
  'title',
  'summary',
  'status',
  'date',
  'createdAt',
  'publishedAt',
  'updatedAt',
  'projections',
])

const main = () => {
  const flags = parseFlags(process.argv.slice(2))
  const sourcePath = resolveContentFile(requireFlag(flags, 'source'))
  const language = requireFlag(flags, 'language')
  const title = requireFlag(flags, 'title')
  const summary = requireFlag(flags, 'summary')
  const status = optionalFlag(flags, 'status', 'draft')
  if (!isLanguage(language)) throw new Error('--language must be a BCP 47 language tag.')
  if (!isSlug(status)) throw new Error('--status must be lowercase kebab-case.')

  const source = parseCanonicalDocument(sourcePath)
  const id = source.frontmatter.id
  const slug = source.frontmatter.slug
  const type = source.frontmatter.type
  if (typeof id !== 'string' || typeof slug !== 'string' || typeof type !== 'string') {
    throw new Error(`${source.relativePath} is missing id, slug, or type.`)
  }
  if (!isSlug(slug) || !isType(type)) throw new Error(`${source.relativePath} has invalid shared identity metadata.`)

  const targetPath = path.join(path.dirname(sourcePath), canonicalFilename(slug, id, language))
  if (fs.existsSync(targetPath)) throw new Error(`Language variant already exists: ${relativeToWorkspace(targetPath)}`)

  const inherited = Object.fromEntries(
    Object.entries(source.frontmatter).filter(([key]) => !localeSpecificFields.has(key)),
  )
  const timestamp = localIsoTimestamp()
  const document = formatCanonicalDocument({
    ...inherited,
    language,
    title,
    summary,
    createdAt: timestamp,
    updatedAt: timestamp,
    status,
  })
  fs.writeFileSync(targetPath, document, { encoding: 'utf8', flag: 'wx' })

  console.log(`Created ${relativeToWorkspace(targetPath)}`)
  console.log(`id: ${id}`)
}

try {
  main()
} catch (error) {
  console.error(`content:variant failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
