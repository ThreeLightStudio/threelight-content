import path from 'node:path'
import {
  isContentId,
  isLanguage,
  isSlug,
  isTimestamp,
  isType,
  parseCanonicalDocument,
  stableJson,
  walkContentMarkdown,
} from './lib/content'

const FILENAME_PATTERN = /^([a-z0-9]+(?:-[a-z0-9]+)*)--([A-Za-z0-9]{8})\.([a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*)\.md$/
const TOPIC_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const requiredFields = ['id', 'slug', 'type', 'language', 'title', 'summary', 'createdAt', 'updatedAt', 'status']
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

interface IdentityRecord {
  relativePath: string
  language: string
  slug: string
  type: string
  sharedMetadata: string
}

const main = () => {
  const files = walkContentMarkdown()
  const errors: string[] = []
  const identities = new Map<string, IdentityRecord[]>()

  for (const filePath of files) {
    let document
    try {
      document = parseCanonicalDocument(filePath)
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
      continue
    }

    const filename = path.basename(filePath)
    const match = filename.match(FILENAME_PATTERN)
    if (!match) {
      errors.push(`${document.relativePath}: filename must be <slug>--<id>.<language>.md.`)
      continue
    }
    const [, filenameSlug, filenameId, filenameLanguage] = match
    const metadata = document.frontmatter
    for (const field of requiredFields) {
      if (typeof metadata[field] !== 'string' || !(metadata[field] as string).trim()) {
        errors.push(`${document.relativePath}: ${field} must be a non-empty string.`)
      }
    }
    if (typeof metadata.id === 'string' && !isContentId(metadata.id)) errors.push(`${document.relativePath}: invalid id.`)
    if (typeof metadata.slug === 'string' && !isSlug(metadata.slug)) errors.push(`${document.relativePath}: invalid slug.`)
    if (typeof metadata.type === 'string' && !isType(metadata.type)) errors.push(`${document.relativePath}: invalid type.`)
    if (typeof metadata.language === 'string' && !isLanguage(metadata.language)) errors.push(`${document.relativePath}: invalid language.`)
    for (const field of ['createdAt', 'updatedAt', 'publishedAt']) {
      if (metadata[field] !== undefined && (typeof metadata[field] !== 'string' || !isTimestamp(metadata[field] as string))) {
        errors.push(`${document.relativePath}: ${field} must be an ISO-8601 timestamp.`)
      }
    }
    if (metadata.date !== undefined && (typeof metadata.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(metadata.date))) {
      errors.push(`${document.relativePath}: date must be YYYY-MM-DD.`)
    }
    if (metadata.date !== undefined && metadata.publishedAt !== undefined) {
      errors.push(`${document.relativePath}: date and publishedAt cannot coexist.`)
    }
    if (metadata.topics !== undefined) {
      if (!Array.isArray(metadata.topics) || metadata.topics.some((topic) => typeof topic !== 'string' || !TOPIC_PATTERN.test(topic))) {
        errors.push(`${document.relativePath}: topics must be an array of lowercase kebab-case strings.`)
      }
    }
    if (metadata.series !== undefined && (typeof metadata.series !== 'string' || !TOPIC_PATTERN.test(metadata.series))) {
      errors.push(`${document.relativePath}: series must be a lowercase kebab-case string.`)
    }
    if (metadata.id !== filenameId || metadata.slug !== filenameSlug || metadata.language !== filenameLanguage) {
      errors.push(`${document.relativePath}: filename identity does not match frontmatter.`)
    }

    if (typeof metadata.id === 'string' && typeof metadata.slug === 'string' && typeof metadata.type === 'string' && typeof metadata.language === 'string') {
      const shared = Object.fromEntries(
        Object.entries(metadata).filter(([key]) => !localeSpecificFields.has(key)),
      )
      const records = identities.get(metadata.id) ?? []
      records.push({
        relativePath: document.relativePath,
        language: metadata.language,
        slug: metadata.slug,
        type: metadata.type,
        sharedMetadata: stableJson(shared),
      })
      identities.set(metadata.id, records)
    }
  }

  for (const [id, records] of identities) {
    const languages = new Set<string>()
    const first = records[0]
    for (const record of records) {
      if (languages.has(record.language)) errors.push(`${id}: duplicate language variant ${record.language}.`)
      languages.add(record.language)
      if (record.slug !== first.slug || record.type !== first.type || record.sharedMetadata !== first.sharedMetadata) {
        errors.push(`${id}: locale variants must share slug, type, and shared metadata.`)
      }
    }
  }

  if (errors.length > 0) {
    console.error(`content:check failed with ${errors.length} error(s):`)
    errors.forEach((error) => console.error(`- ${error}`))
    process.exitCode = 1
    return
  }
  console.log(`content:check passed: ${files.length} canonical Markdown documents.`)
}

main()
