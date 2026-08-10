import fs from 'node:fs'
import path from 'node:path'
import {
  canonicalFilename,
  contentRoot,
  formatCanonicalDocument,
  generateContentId,
  isLanguage,
  isSlug,
  isType,
  localIsoTimestamp,
  optionalFlag,
  parseCanonicalDocument,
  parseFlags,
  relativeToWorkspace,
  requireFlag,
  resolveContentDirectory,
  walkContentMarkdown,
} from './lib/content'

const main = () => {
  const flags = parseFlags(process.argv.slice(2))
  const targetDirectory = resolveContentDirectory(requireFlag(flags, 'path'))
  const type = requireFlag(flags, 'type')
  const slug = requireFlag(flags, 'slug')
  const language = requireFlag(flags, 'language')
  const title = requireFlag(flags, 'title')
  const summary = requireFlag(flags, 'summary')
  const status = optionalFlag(flags, 'status', 'draft')

  if (!isType(type)) throw new Error('--type must be lowercase kebab-case.')
  if (!isSlug(slug)) throw new Error('--slug must be lowercase kebab-case.')
  if (!isLanguage(language)) throw new Error('--language must be a BCP 47 language tag.')
  if (!isSlug(status)) throw new Error('--status must be lowercase kebab-case.')

  const existingIds = new Set(
    walkContentMarkdown().map((filePath) => {
      const value = parseCanonicalDocument(filePath).frontmatter.id
      return typeof value === 'string' ? value : ''
    }),
  )
  let id = generateContentId()
  while (existingIds.has(id)) id = generateContentId()

  fs.mkdirSync(targetDirectory, { recursive: true })
  const filePath = path.join(targetDirectory, canonicalFilename(slug, id, language))
  if (fs.existsSync(filePath)) throw new Error(`Target file already exists: ${relativeToWorkspace(filePath)}`)

  const timestamp = localIsoTimestamp()
  const document = formatCanonicalDocument({
    id,
    slug,
    type,
    language,
    title,
    summary,
    createdAt: timestamp,
    updatedAt: timestamp,
    status,
  })
  fs.writeFileSync(filePath, document, { encoding: 'utf8', flag: 'wx' })

  console.log(`Created ${relativeToWorkspace(filePath)}`)
  console.log(`id: ${id}`)
}

try {
  main()
} catch (error) {
  console.error(`content:new failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
