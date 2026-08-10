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
  'atlas',
])

const ATLAS_BLOCK_TYPES = new Set(['narrative', 'concept', 'diagram', 'insight', 'note'])
const ATLAS_BLOCK_FORMATS = new Set(['markdown', 'text', 'mermaid', 'code'])
const ATLAS_ROADMAP_KINDS = new Set(['incident', 'concept'])
const ATLAS_ROADMAP_STATUSES = new Set(['completed', 'current', 'locked', 'stable'])
const ATLAS_ROADMAP_TYPES = new Set([
  'Narrative Note',
  'Field Manual',
  'Concept Map',
  'System Protocol',
  'Lab Note',
])
const ATLAS_LAYERS = new Set(['observation', 'surface', 'display', 'lower', 'core', 'logic'])

interface IdentityRecord {
  relativePath: string
  language: string
  slug: string
  type: string
  sharedMetadata: string
  atlasSharedMetadata: string
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string' && item.trim())

const atlasSharedMetadata = (value: unknown): string => {
  if (!isRecord(value)) return stableJson(value)
  const roadmap = isRecord(value.roadmap) ? { ...value.roadmap } : value.roadmap
  if (isRecord(roadmap)) delete roadmap.narrative
  const record = isRecord(value.record) ? { ...value.record } : value.record
  if (isRecord(record)) {
    delete record.atlasTime
    delete record.actualWork
    delete record.remainingCost
  }
  const shared = { ...value, roadmap, record }
  delete shared.appliedProjectLabels
  return stableJson(shared)
}

const validateAtlas = (
  metadata: Record<string, unknown>,
  label: string,
  body: string,
  errors: string[],
) => {
  const isAtlasLog =
    metadata.type === 'log' && metadata.series === 'threelight-studio-evolution'
  if (metadata.atlas === undefined) {
    if (isAtlasLog) {
      errors.push(`${label}: threelight-studio-evolution logs must declare atlas metadata.`)
    }
    return
  }
  if (!isAtlasLog) {
    errors.push(`${label}: atlas metadata is only valid for threelight-studio-evolution logs.`)
    return
  }
  const atlas = metadata.atlas
  if (!isRecord(atlas)) {
    errors.push(`${label}: atlas must be an object.`)
    return
  }
  if (typeof atlas.territory !== 'string' || !atlas.territory.trim()) {
    errors.push(`${label}: atlas.territory must be a non-empty string.`)
  }
  const roadmap = atlas.roadmap
  if (!isRecord(roadmap)) {
    errors.push(`${label}: atlas.roadmap must be an object.`)
  } else {
    if (!ATLAS_ROADMAP_KINDS.has(roadmap.kind as string)) errors.push(`${label}: atlas.roadmap.kind is invalid.`)
    if (!ATLAS_ROADMAP_STATUSES.has(roadmap.status as string)) errors.push(`${label}: atlas.roadmap.status is invalid.`)
    if (!Number.isInteger(roadmap.difficulty) || (roadmap.difficulty as number) < 1) errors.push(`${label}: atlas.roadmap.difficulty must be a positive integer.`)
    if (!ATLAS_ROADMAP_TYPES.has(roadmap.type as string)) errors.push(`${label}: atlas.roadmap.type is invalid.`)
    if (!Number.isInteger(roadmap.order) || (roadmap.order as number) < 1) errors.push(`${label}: atlas.roadmap.order must be a positive integer.`)
    if (!isStringArray(roadmap.tags)) errors.push(`${label}: atlas.roadmap.tags must be a string array.`)
    if (typeof roadmap.narrative !== 'string' || !roadmap.narrative.trim()) errors.push(`${label}: atlas.roadmap.narrative must be a non-empty string.`)
  }
  const record = atlas.record
  if (!isRecord(record)) {
    errors.push(`${label}: atlas.record must be an object.`)
  } else {
    for (const field of ['atlasTime', 'actualWork', 'remainingCost']) {
      if (typeof record[field] !== 'string' || !(record[field] as string).trim()) errors.push(`${label}: atlas.record.${field} must be a non-empty string.`)
    }
    if (!isStringArray(record.relatedLayers) || record.relatedLayers.some((layer) => !ATLAS_LAYERS.has(layer))) {
      errors.push(`${label}: atlas.record.relatedLayers must contain valid Atlas layers.`)
    }
  }
  if (!isStringArray(atlas.relatedDocuments) || atlas.relatedDocuments.some((id) => !isContentId(id))) {
    errors.push(`${label}: atlas.relatedDocuments must contain canonical content IDs.`)
  }
  if (!isStringArray(atlas.appliedProjectLabels)) errors.push(`${label}: atlas.appliedProjectLabels must be a string array.`)
  if (!Array.isArray(atlas.blocks) || atlas.blocks.length === 0) {
    errors.push(`${label}: atlas.blocks must be a non-empty array.`)
  } else {
    const blockIds = new Set<string>()
    const declaredBlockIds: string[] = []
    for (const [index, block] of atlas.blocks.entries()) {
      if (!isRecord(block) || typeof block.id !== 'string' || !block.id.trim()) {
        errors.push(`${label}: atlas.blocks[${index}].id must be a non-empty string.`)
        continue
      }
      if (blockIds.has(block.id)) errors.push(`${label}: atlas.blocks contains duplicate id ${block.id}.`)
      blockIds.add(block.id)
      declaredBlockIds.push(block.id)
      if (!ATLAS_BLOCK_TYPES.has(block.type as string)) errors.push(`${label}: atlas.blocks[${index}].type is invalid.`)
      if (!ATLAS_BLOCK_FORMATS.has(block.format as string)) errors.push(`${label}: atlas.blocks[${index}].format is invalid.`)
    }
    const markerIds = [
      ...body.matchAll(/<!-- threelight-atlas-block:([^\s]+) -->/g),
    ].map((match) => match[1])
    if (markerIds.length !== declaredBlockIds.length) {
      errors.push(`${label}: body must contain one Atlas block anchor for every atlas.blocks entry.`)
    } else if (markerIds.some((marker, index) => marker !== declaredBlockIds[index])) {
      errors.push(`${label}: Atlas block anchors must follow atlas.blocks order.`)
    }
  }
}

const main = () => {
  const files = walkContentMarkdown()
  const errors: string[] = []
  const identities = new Map<string, IdentityRecord[]>()
  const canonicalIds = new Set<string>()
  const atlasReferences: Array<{ label: string; id: string }> = []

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
    validateAtlas(metadata, document.relativePath, document.body, errors)
    if (isRecord(metadata.atlas) && isStringArray(metadata.atlas.relatedDocuments)) {
      atlasReferences.push(...metadata.atlas.relatedDocuments.map((id) => ({ label: document.relativePath, id })))
    }
    if (metadata.id !== filenameId || metadata.slug !== filenameSlug || metadata.language !== filenameLanguage) {
      errors.push(`${document.relativePath}: filename identity does not match frontmatter.`)
    }

    if (typeof metadata.id === 'string' && typeof metadata.slug === 'string' && typeof metadata.type === 'string' && typeof metadata.language === 'string') {
      canonicalIds.add(metadata.id)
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
        atlasSharedMetadata: atlasSharedMetadata(metadata.atlas),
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
      if (
        record.slug !== first.slug ||
        record.type !== first.type ||
        record.sharedMetadata !== first.sharedMetadata ||
        record.atlasSharedMetadata !== first.atlasSharedMetadata
      ) {
        errors.push(`${id}: locale variants must share slug, type, and shared metadata.`)
      }
    }
  }

  for (const reference of atlasReferences) {
    if (!canonicalIds.has(reference.id)) errors.push(`${reference.label}: atlas.relatedDocuments references missing canonical ID ${reference.id}.`)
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
