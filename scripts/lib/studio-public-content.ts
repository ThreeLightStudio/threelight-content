import fs from 'node:fs'
import path from 'node:path'
import {
  atomicWrite,
  canonicalDocumentSha256,
  canonicalFilename,
  formatCanonicalDocument,
  generateContentId,
  isContentId,
  isLanguage,
  isSlug,
  isTimestamp,
  isType,
  parseCanonicalDocument,
  stableJson,
  type Frontmatter,
} from './content'

type JsonRecord = Record<string, unknown>
type Language = 'ko' | 'en'

export const studioProjectSlugs = [
  'mapbridge',
  'threelight-studio',
  'rendium',
  'miridih',
] as const

export const supportedProjectSectionComponents = new Set([
  'detail-header',
  'section-title',
  'brand-overview',
  'narrative-stack',
  'mermaid-diagram',
  'case-study-header',
  'decision-timeline',
  'feature-grid',
  'prose-markdown',
  'stat-grid',
  'detail-footer',
  'panel-stack',
  'decision-cards',
  'implementation-cards',
  'status-panel',
  'competency-grid',
  'achievement-cards',
  'monthly-log-stream',
])

const languages: Language[] = ['ko', 'en']
const topicPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const presentationalKeys = new Set([
  'accent',
  'alt',
  'atlasLink',
  'atlasPath',
  'breadcrumbLabel',
  'breadcrumbProjects',
  'breadcrumbTone',
  'changelogButton',
  'className',
  'component',
  'defaultTab',
  'headerChips',
  'href',
  'id',
  'kind',
  'labels',
  'logo',
  'num',
  'periodSeparator',
  'route',
  'showLogo',
  'splitLabel',
  'src',
  'stackOnMobile',
  'streamMeta',
  'to',
  'tone',
  'variant',
  'yearFilters',
])

export interface ExpectedCanonicalDocument {
  relativePath: string
  frontmatter: Frontmatter
  body: string
  source: string
}

export interface StudioMigrationOptions {
  studioRoot: string
  contentDirectory: string
  allowNewProjectIds: boolean
  reconcileExistingAtlas?: boolean
  now: string
}

export interface StudioMigrationResult {
  documents: ExpectedCanonicalDocument[]
  created: string[]
  checked: string[]
  curated: string[]
  reconciled: string[]
}

const fail = (message: string): never => {
  throw new Error(`Studio public-content migration: ${message}`)
}

const isRecord = (value: unknown): value is JsonRecord =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const record = (value: unknown, label: string): JsonRecord => {
  if (!isRecord(value)) fail(`${label} must be an object.`)
  return value
}

const array = (value: unknown, label: string): unknown[] => {
  if (!Array.isArray(value)) fail(`${label} must be an array.`)
  return value
}

const string = (value: unknown, label: string): string => {
  if (typeof value !== 'string' || !value.trim()) fail(`${label} must be a non-empty string.`)
  return value
}

const optionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value : undefined

const localized = (value: unknown, language: Language, label: string): string =>
  string(record(value, label)[language], `${label}.${language}`)

const isLocalized = (value: unknown): value is JsonRecord =>
  isRecord(value) && typeof value.ko === 'string' && typeof value.en === 'string'

const readJson = (filePath: string): JsonRecord => {
  if (!fs.existsSync(filePath)) fail(`source file not found: ${filePath}`)
  try {
    return record(JSON.parse(fs.readFileSync(filePath, 'utf8')), filePath)
  } catch (error) {
    fail(`could not parse ${filePath}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

const normalizedBody = (body: string): string =>
  body.trimEnd()
    ? `${body
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t]{2,}(?=\n)/g, '\\')
      .replace(/[ \t]+(?=\n|$)/g, '')
      .trimEnd()}\n`
    : ''

const studioPublicOrigin = 'https://threelight-studio.com'

const normalizeStudioRootRelativeLinks = (value: string): string =>
  value.replace(/\]\(\/(?!\/)/g, `](${studioPublicOrigin}/`)

const joinBlocks = (blocks: Array<string | undefined>): string =>
  normalizedBody(blocks.filter((block): block is string => Boolean(block?.trim())).join('\n\n'))

const heading = (level: number, text: string): string => `${'#'.repeat(level)} ${text}`

const labelFor = (key: string): string =>
  key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/^./, (character) => character.toUpperCase())

const normalizeTopic = (value: string, label: string): string => {
  const topic = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (!topicPattern.test(topic)) fail(`${label} cannot be normalized to a topic.`)
  return topic
}

const topicsFrom = (values: unknown, label: string): string[] => {
  const source = array(values, label)
  const topics = source.map((value, index) => normalizeTopic(string(value, `${label}[${index}]`), `${label}[${index}]`))
  return [...new Set(topics)]
}

const maybeLocalized = (value: unknown, language: Language): string | undefined => {
  if (typeof value === 'string' && value.trim()) return value
  if (isLocalized(value)) return optionalString(value[language])
  return undefined
}

const renderLink = (value: JsonRecord, language: Language): string | undefined => {
  const href = optionalString(value.href)
  if (!href) return undefined
  const label = maybeLocalized(value.label, language)
  return label ? `[${label}](${href})` : `<${href}>`
}

const renderStructuredValue = (value: unknown, language: Language, level: number, label?: string): string[] => {
  if (typeof value === 'string' || typeof value === 'number') {
    const text = String(value)
    return label ? [`**${labelFor(label)}:** ${text}`] : [text]
  }
  if (isLocalized(value)) {
    const text = optionalString(value[language])
    return text ? (label ? [`**${labelFor(label)}:** ${text}`] : [text]) : []
  }
  if (Array.isArray(value)) {
    if (value.every((entry) => typeof entry === 'string' || typeof entry === 'number')) {
      const rendered = value.map(String).join(', ')
      return rendered ? (label ? [`**${labelFor(label)}:** ${rendered}`] : [rendered]) : []
    }
    return value.flatMap((entry) => renderStructuredValue(entry, language, level, label))
  }
  if (!isRecord(value)) return []

  const link = renderLink(value, language)
  if (link) return label ? [`**${labelFor(label)}:** ${link}`] : [link]

  const title = ['title', 'heading', 'tech', 'label']
    .map((key) => maybeLocalized(value[key], language))
    .find((candidate): candidate is string => Boolean(candidate))
  const blocks: string[] = []
  if (title) blocks.push(heading(level, title))

  for (const [key, child] of Object.entries(value)) {
    if (presentationalKeys.has(key) || ['title', 'heading', 'tech', 'label'].includes(key)) continue
    if (key === 'markdown') {
      const markdown = maybeLocalized(child, language)
      if (markdown) blocks.push(markdown)
      continue
    }
    if (key === 'chart') {
      const chart = maybeLocalized(child, language)
      if (chart) blocks.push(`\`\`\`mermaid\n${chart}\n\`\`\``)
      continue
    }
    if (key === 'code') {
      const code = maybeLocalized(child, language)
      if (code) blocks.push(`\`\`\`ts\n${code}\n\`\`\``)
      continue
    }
    const childBlocks = renderStructuredValue(child, language, title ? level + 1 : level, key)
    blocks.push(...childBlocks)
  }
  return blocks
}

const renderProjectHeader = (content: JsonRecord, language: Language): string => {
  const blocks: string[] = []
  const description = maybeLocalized(content.description, language)
  if (description) blocks.push(description)
  for (const key of ['category', 'period', 'referenceVersion']) {
    const value = maybeLocalized(content[key], language)
    if (value) blocks.push(`**${labelFor(key)}:** ${value}`)
  }
  const status = record(content.statusBadge ?? {}, 'detail-header.statusBadge')
  const statusLabel = optionalString(status.label)
  if (statusLabel) blocks.push(`**Status:** ${statusLabel}`)
  return joinBlocks(blocks)
}

const renderMermaidDiagram = (content: JsonRecord, language: Language): string => {
  const blocks: string[] = []
  const title = maybeLocalized(content.title, language)
  if (title) blocks.push(heading(3, title))
  const chart = localized(content.chart, language, 'mermaid-diagram.content.chart')
  blocks.push(`\`\`\`mermaid\n${chart}\n\`\`\``)
  const caption = maybeLocalized(content.caption, language)
  if (caption) blocks.push(caption)
  return joinBlocks(blocks)
}

export const renderProjectSections = (sections: unknown, language: Language): string => {
  const blocks: string[] = []
  for (const [index, rawSection] of array(sections, 'project.sections').entries()) {
    const section = record(rawSection, `project.sections[${index}]`)
    const component = string(section.component, `project.sections[${index}].component`)
    if (!supportedProjectSectionComponents.has(component)) {
      fail(`unsupported project section component: ${component}`)
    }
    const content = record(section.content, `project.sections[${index}].content`)
    switch (component) {
      case 'detail-header':
        blocks.push(renderProjectHeader(content, language))
        break
      case 'section-title':
        blocks.push(heading(2, localized(content.title, language, 'section-title.content.title')))
        break
      case 'mermaid-diagram':
        blocks.push(renderMermaidDiagram(content, language))
        break
      case 'prose-markdown': {
        const markdown = localized(content.markdown, language, 'prose-markdown.content.markdown')
        blocks.push(markdown)
        break
      }
      case 'detail-footer': {
        const meta = optionalString(content.meta)
        if (meta) blocks.push(`**Project context:** ${meta}`)
        break
      }
      default:
        blocks.push(...renderStructuredValue(content, language, 3))
    }
  }
  return joinBlocks(blocks)
}

const projectTitleFromTimeline = (entry: JsonRecord, language: Language): string => {
  const title = record(entry.title, 'portfolio timeline title')
  const kind = string(title.kind, 'portfolio timeline title.kind')
  if (kind === 'split-localized') return string(title.title, 'portfolio timeline title.title')
  if (kind === 'split') return string(record(title.value, 'portfolio timeline title.value').title, 'portfolio timeline title.value.title')
  if (kind === 'text') return string(title.value, 'portfolio timeline title.value')
  fail(`unsupported portfolio timeline title kind: ${kind} (${language})`)
}

const timelineProjectContext = (entry: JsonRecord, language: Language): string => {
  const title = record(entry.title, 'portfolio timeline title')
  const kind = string(title.kind, 'portfolio timeline title.kind')
  const subtitle =
    kind === 'split-localized'
      ? localized(title.subtitle, language, 'portfolio timeline title.subtitle')
      : kind === 'split'
        ? optionalString(record(title.value, 'portfolio timeline title.value').subtitle)
        : undefined
  const period = optionalString(entry.period)
  return joinBlocks([
    subtitle ? `**Project type:** ${subtitle}` : undefined,
    period ? `**Period:** ${period}` : undefined,
  ])
}

const findTimelineEntries = (portfolio: JsonRecord): Map<string, JsonRecord> => {
  const timeline = array(portfolio.sections, 'portfolio.sections')
    .map((section, index) => record(section, `portfolio.sections[${index}]`))
    .find((section) => section.component === 'timeline')
  if (!timeline) fail('portfolio is missing its timeline section.')
  const entries = array(record(timeline.content, 'portfolio timeline.content').entries, 'portfolio timeline.entries')
  const featured = entries
    .map((entry, index) => record(entry, `portfolio timeline.entries[${index}]`))
    .filter((entry) => entry.kind === 'featured')
  const bySlug = new Map(featured.map((entry) => [string(entry.id, 'portfolio timeline entry.id'), entry]))
  const actual = [...bySlug.keys()].sort()
  const expected = [...studioProjectSlugs].sort()
  if (actual.length !== expected.length || actual.some((slug, index) => slug !== expected[index])) {
    fail(`portfolio featured projects must be exactly ${expected.join(', ')}.`)
  }
  return bySlug
}

interface ExistingProjectRecord {
  id: string
  createdAt: string
  updatedAt: string
}

const readExistingProjectRecords = (contentDirectory: string): Map<string, ExistingProjectRecord> => {
  if (!fs.existsSync(contentDirectory)) return new Map()
  const files = fs.readdirSync(contentDirectory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(contentDirectory, entry.name)
    if (entry.isDirectory()) return readMarkdownPaths(entryPath)
    return entry.isFile() && entry.name.endsWith('.md') ? [entryPath] : []
  })
  const records = new Map<string, { ids: Set<string>; timestamps: Set<string> }>()
  for (const filePath of files) {
    const document = parseCanonicalDocument(filePath)
    if (document.frontmatter.type !== 'project' || typeof document.frontmatter.slug !== 'string') continue
    if (typeof document.frontmatter.id !== 'string' || !isContentId(document.frontmatter.id)) {
      fail(`${document.relativePath} has an invalid project identity.`)
    }
    const createdAt = document.frontmatter.createdAt
    const updatedAt = document.frontmatter.updatedAt
    if (typeof createdAt !== 'string' || typeof updatedAt !== 'string' || !isTimestamp(createdAt) || !isTimestamp(updatedAt)) {
      fail(`${document.relativePath} has invalid project timestamps.`)
    }
    const values = records.get(document.frontmatter.slug) ?? { ids: new Set<string>(), timestamps: new Set<string>() }
    values.ids.add(document.frontmatter.id)
    values.timestamps.add(`${createdAt}\u0000${updatedAt}`)
    records.set(document.frontmatter.slug, values)
  }
  return new Map(
    [...records.entries()].map(([slug, values]) => {
      if (values.ids.size !== 1) fail(`project ${slug} maps to more than one canonical ID.`)
      const [createdAt, updatedAt] = [...values.timestamps][0].split('\u0000')
      return [slug, { id: [...values.ids][0], createdAt, updatedAt }]
    }),
  )
}

const readMarkdownPaths = (directory: string): string[] =>
  fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) return readMarkdownPaths(entryPath)
    return entry.isFile() && entry.name.endsWith('.md') ? [entryPath] : []
  })

const existingCanonicalIds = (contentDirectory: string): Set<string> => {
  if (!fs.existsSync(contentDirectory)) return new Set()
  return new Set(
    readMarkdownPaths(contentDirectory).flatMap((filePath) => {
      const id = parseCanonicalDocument(filePath).frontmatter.id
      return typeof id === 'string' ? [id] : []
    }),
  )
}

const allocateProjectId = (
  slug: string,
  existing: Map<string, ExistingProjectRecord>,
  ids: Set<string>,
  allowNew: boolean,
): string => {
  const current = existing.get(slug)?.id
  if (current) return current
  if (!allowNew) fail(`missing canonical project identity for ${slug}. Run --mode write first.`)
  let id = generateContentId()
  while (ids.has(id)) id = generateContentId()
  ids.add(id)
  return id
}

const canonicalDocument = (
  directory: string,
  slug: string,
  id: string,
  language: Language,
  type: 'project' | 'log',
  title: string,
  summary: string,
  createdAt: string,
  updatedAt: string,
  status: 'active' | 'published',
  body: string,
  source: string,
  optional: Frontmatter = {},
): ExpectedCanonicalDocument => ({
  relativePath: path.join(directory, canonicalFilename(slug, id, language)),
    frontmatter: {
      id,
      slug,
      type,
      language,
      title: normalizeStudioRootRelativeLinks(title),
      summary: normalizeStudioRootRelativeLinks(summary),
    createdAt,
    updatedAt,
    status,
    ...optional,
  },
    body: normalizeStudioRootRelativeLinks(body),
  source,
})

const projectDocuments = (
  studioRoot: string,
  contentDirectory: string,
  allowNewProjectIds: boolean,
  now: string,
): ExpectedCanonicalDocument[] => {
  const portfolioPath = path.join(studioRoot, '_docs/projects/portfolio.json')
  const detailsDirectory = path.join(studioRoot, '_docs/projects/details')
  const portfolio = readJson(portfolioPath)
  const timeline = findTimelineEntries(portfolio)
  const existing = readExistingProjectRecords(contentDirectory)
  const allIds = existingCanonicalIds(contentDirectory)
  const details = new Map<string, JsonRecord>()
  for (const fileName of fs.readdirSync(detailsDirectory).filter((fileName) => fileName.endsWith('.json')).sort()) {
    const sourcePath = path.join(detailsDirectory, fileName)
    const detail = readJson(sourcePath)
    const identity = record(detail.identity, `${sourcePath}.identity`)
    details.set(string(identity.slug, `${sourcePath}.identity.slug`), detail)
  }
  const expectedDetailSlugs = ['threelight-studio', 'rendium', 'miridih']
  if (details.size !== expectedDetailSlugs.length || expectedDetailSlugs.some((slug) => !details.has(slug))) {
    fail(`project detail sources must be exactly ${expectedDetailSlugs.join(', ')}.`)
  }

  const documents: ExpectedCanonicalDocument[] = []
  for (const slug of studioProjectSlugs) {
    const timelineEntry = timeline.get(slug)
    if (!timelineEntry) fail(`missing portfolio entry for ${slug}.`)
    const detail = details.get(slug)
    const id = allocateProjectId(slug, existing, allIds, allowNewProjectIds)
    const header = detail
      ? array(detail.sections, `${slug}.sections`)
          .map((section, index) => record(section, `${slug}.sections[${index}]`))
          .find((section) => section.component === 'detail-header')
      : undefined
    const headerContent = header ? record(header.content, `${slug}.detail-header.content`) : undefined
    const metadata = detail ? record(detail.recordMeta, `${slug}.recordMeta`) : undefined
    const tags = headerContent?.tags ?? timelineEntry.tags
    const hashtags = headerContent?.hashtags ?? []
    const topics = [...new Set([...topicsFrom(tags, `${slug}.tags`), ...topicsFrom(hashtags, `${slug}.hashtags`)])]

    for (const language of languages) {
      const title = headerContent
        ? localized(headerContent.title, language, `${slug}.detail-header.title`)
        : projectTitleFromTimeline(timelineEntry, language)
      const summary = headerContent
        ? localized(headerContent.description, language, `${slug}.detail-header.description`)
        : localized(timelineEntry.description, language, `${slug}.timeline.description`)
      const body = detail
        ? renderProjectSections(detail.sections, language)
        : joinBlocks([
            summary,
            timelineProjectContext(timelineEntry, language).trimEnd(),
            optionalString(record(timelineEntry.liveLink ?? {}, `${slug}.liveLink`).href)
              ? `<${string(record(timelineEntry.liveLink, `${slug}.liveLink`).href, `${slug}.liveLink.href`)}>`
              : undefined,
          ])
      const existingProject = existing.get(slug)
      const createdAt = metadata
        ? string(metadata.createdAt, `${slug}.recordMeta.createdAt`)
        : existingProject?.createdAt ?? now
      const updatedAt = metadata
        ? string(metadata.updatedAt, `${slug}.recordMeta.updatedAt`)
        : existingProject?.updatedAt ?? now
      if (!isTimestamp(createdAt) || !isTimestamp(updatedAt)) fail(`${slug} has invalid source timestamps.`)
      documents.push(
        canonicalDocument(
          'projects',
          slug,
          id,
          language,
          'project',
          title,
          summary,
          createdAt,
          updatedAt,
          'active',
          body,
          detail ? path.join('_docs/projects/details', `${slug}.json`) : '_docs/projects/portfolio.json',
          { topics },
        ),
      )
    }
  }
  return documents
}

const atlasBody = (blocks: unknown, language: Language, source: string): string =>
  joinBlocks(
    array(blocks, `${source}.blocks`).map((rawBlock, index) => {
      const block = record(rawBlock, `${source}.blocks[${index}]`)
      const id = string(block.id, `${source}.blocks[${index}].id`)
      const title = localized(block.title, language, `${source}.blocks[${index}].title`)
      const body = localized(block.body, language, `${source}.blocks[${index}].body`)
      const format = string(block.format, `${source}.blocks[${index}].format`)
      const anchor = `<!-- threelight-atlas-block:${id} -->`
      if (format === 'markdown' || format === 'text') return `${anchor}\n\n${heading(2, title)}\n\n${body}`
      if (format === 'mermaid') return `${anchor}\n\n${heading(2, title)}\n\n\`\`\`mermaid\n${body}\n\`\`\``
      if (format === 'code') return `${anchor}\n\n${heading(2, title)}\n\n\`\`\`\n${body}\n\`\`\``
      fail(`unsupported Atlas block format ${format} in ${source}.`)
    }),
  )

const atlasDocuments = (studioRoot: string): ExpectedCanonicalDocument[] => {
  const episodesDirectory = path.join(studioRoot, '_docs/world/episodes')
  const sourceEntries = fs.readdirSync(episodesDirectory, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return []
    const territoryDirectory = path.join(episodesDirectory, entry.name)
    return fs.readdirSync(territoryDirectory)
      .filter((fileName) => fileName.endsWith('.json'))
      .sort()
      .map((fileName) => ({ territory: entry.name, sourcePath: path.join(territoryDirectory, fileName) }))
  })
  if (sourceEntries.length !== 18) fail(`expected 18 Atlas episode sources, found ${sourceEntries.length}.`)

  const sources = sourceEntries.map(({ territory, sourcePath }) => {
    const source = readJson(sourcePath)
    const identity = record(source.identity, `${sourcePath}.identity`)
    const uid = string(identity.uid, `${sourcePath}.identity.uid`)
    const id = string(identity.publicId, `${sourcePath}.identity.publicId`)
    if (!isContentId(id)) fail(`${sourcePath} has an invalid canonical Atlas identity.`)
    return { territory, sourcePath, source, identity, uid, id }
  })
  const publicIdByUid = new Map(sources.map(({ uid, id }) => [uid, id]))
  const documents: ExpectedCanonicalDocument[] = []
  for (const { territory, sourcePath, source, identity, id } of sources) {
    const meta = record(source.recordMeta, `${sourcePath}.recordMeta`)
    const roadmap = record(source.roadmap, `${sourcePath}.roadmap`)
    const slug = string(identity.slug, `${sourcePath}.identity.slug`)
    const createdAt = string(meta.documentCreatedAt, `${sourcePath}.recordMeta.documentCreatedAt`)
    const updatedAt = string(meta.documentUpdatedAt, `${sourcePath}.recordMeta.documentUpdatedAt`)
    const date = string(meta.realDate, `${sourcePath}.recordMeta.realDate`)
    if (!isTimestamp(createdAt) || !isTimestamp(updatedAt)) {
      fail(`${sourcePath} has invalid canonical Atlas identity or timestamps.`)
    }
    const topics = topicsFrom(roadmap.tags, `${sourcePath}.roadmap.tags`)
    const relatedDocuments = array(source.relatedNodeUids, `${sourcePath}.relatedNodeUids`).map((relatedUid, index) => {
      const publicId = publicIdByUid.get(string(relatedUid, `${sourcePath}.relatedNodeUids[${index}]`))
      if (!publicId) fail(`${sourcePath}.relatedNodeUids[${index}] does not reference a migrated Atlas document.`)
      return publicId
    })
    const relatedLayers = array(meta.relatedLayers, `${sourcePath}.recordMeta.relatedLayers`).map((layer, index) =>
      string(layer, `${sourcePath}.recordMeta.relatedLayers[${index}]`),
    )
    const blocks = array(source.blocks, `${sourcePath}.blocks`).map((rawBlock, index) => {
      const block = record(rawBlock, `${sourcePath}.blocks[${index}]`)
      return {
        id: string(block.id, `${sourcePath}.blocks[${index}].id`),
        type: string(block.type, `${sourcePath}.blocks[${index}].type`),
        format: string(block.format, `${sourcePath}.blocks[${index}].format`),
      }
    })
    for (const language of languages) {
      const atlas = {
        territory,
        roadmap: {
          kind: string(roadmap.kind, `${sourcePath}.roadmap.kind`),
          status: string(roadmap.status, `${sourcePath}.roadmap.status`),
          difficulty: roadmap.difficulty,
          type: string(roadmap.type, `${sourcePath}.roadmap.type`),
          order: roadmap.order,
          tags: array(roadmap.tags, `${sourcePath}.roadmap.tags`).map((tag, index) =>
            string(tag, `${sourcePath}.roadmap.tags[${index}]`),
          ),
          narrative: localized(roadmap.narrative, language, `${sourcePath}.roadmap.narrative`),
        },
        record: {
          atlasTime: localized(meta.atlasTime, language, `${sourcePath}.recordMeta.atlasTime`),
          actualWork: localized(meta.actualWork, language, `${sourcePath}.recordMeta.actualWork`),
          remainingCost: localized(meta.remainingCost, language, `${sourcePath}.recordMeta.remainingCost`),
          relatedLayers,
        },
        relatedDocuments,
        appliedProjectLabels: array(source.appliedProjectLabels, `${sourcePath}.appliedProjectLabels`).map((label, index) =>
          string(label, `${sourcePath}.appliedProjectLabels[${index}]`),
        ),
        blocks,
      }
      documents.push(
        canonicalDocument(
          'logs',
          slug,
          id,
          language,
          'log',
          localized(roadmap.title, language, `${sourcePath}.roadmap.title`),
          localized(source.summary, language, `${sourcePath}.summary`),
          createdAt,
          updatedAt,
          'published',
          atlasBody(source.blocks, language, sourcePath),
          path.relative(studioRoot, sourcePath),
          { date, topics, series: 'threelight-studio-evolution', atlas },
        ),
      )
    }
  }
  return documents
}

const validateCanonicalIdentityCollisions = (
  documents: ExpectedCanonicalDocument[],
  contentDirectory: string,
): void => {
  const expectedById = new Map<string, { slug: string; type: string }>()
  const targetPaths = new Set(documents.map((document) => document.relativePath))
  for (const document of documents) {
    const id = string(document.frontmatter.id, `${document.relativePath}.id`)
    const slug = string(document.frontmatter.slug, `${document.relativePath}.slug`)
    const type = string(document.frontmatter.type, `${document.relativePath}.type`)
    const current = expectedById.get(id)
    if (current && (current.slug !== slug || current.type !== type)) {
      fail(`migration sources assign ${id} to more than one canonical work.`)
    }
    expectedById.set(id, { slug, type })
  }
  if (!fs.existsSync(contentDirectory)) return
  for (const filePath of readMarkdownPaths(contentDirectory)) {
    const document = parseCanonicalDocument(filePath)
    const id = document.frontmatter.id
    if (typeof id !== 'string' || !expectedById.has(id)) continue
    const relativePath = path.relative(contentDirectory, filePath)
    if (!targetPaths.has(relativePath)) {
      fail(`canonical ID ${id} is already used by non-migration document ${relativePath}.`)
    }
  }
}

interface CuratedCanonicalDocument {
  path: string
  reason: string
  requiredIdentity: {
    id: string
    slug: string
    type: string
    language: string
    createdAt: string
  }
  approvedDocumentSha256: string
}

const readCuratedCanonicalDocuments = (contentDirectory: string): Map<string, CuratedCanonicalDocument> => {
  const manifestPath = path.resolve(contentDirectory, '..', 'migrations', 'studio-public-content-curation.json')
  if (!fs.existsSync(manifestPath)) return new Map()
  const manifest = readJson(manifestPath)
  const entries = array(manifest.curatedCanonicalDocuments, `${manifestPath}.curatedCanonicalDocuments`)
  const curated = new Map<string, CuratedCanonicalDocument>()
  for (const [index, entry] of entries.entries()) {
    const label = `${manifestPath}.curatedCanonicalDocuments[${index}]`
    const item = record(entry, label)
    const relativePath = string(item.path, `${label}.path`)
    if (path.isAbsolute(relativePath) || relativePath.includes('..')) {
      fail(`${label}.path must stay inside content/.`)
    }
    if (curated.has(relativePath)) fail(`${label}.path duplicates an existing curated document.`)

    const identity = record(item.requiredIdentity, `${label}.requiredIdentity`)
    const requiredIdentity = {
      id: string(identity.id, `${label}.requiredIdentity.id`),
      slug: string(identity.slug, `${label}.requiredIdentity.slug`),
      type: string(identity.type, `${label}.requiredIdentity.type`),
      language: string(identity.language, `${label}.requiredIdentity.language`),
      createdAt: string(identity.createdAt, `${label}.requiredIdentity.createdAt`),
    }
    if (
      !isContentId(requiredIdentity.id) ||
      !isSlug(requiredIdentity.slug) ||
      !isType(requiredIdentity.type) ||
      !isLanguage(requiredIdentity.language) ||
      !isTimestamp(requiredIdentity.createdAt)
    ) {
      fail(`${label}.requiredIdentity is invalid.`)
    }

    const approvedDocumentSha256 = string(item.approvedDocumentSha256, `${label}.approvedDocumentSha256`)
    if (!/^[a-f0-9]{64}$/.test(approvedDocumentSha256)) {
      fail(`${label}.approvedDocumentSha256 must be a lowercase SHA-256 digest.`)
    }
    curated.set(relativePath, {
      path: relativePath,
      reason: string(item.reason, `${label}.reason`),
      requiredIdentity,
      approvedDocumentSha256,
    })
  }
  return curated
}

const validateCuratedCanonicalDocument = (
  filePath: string,
  curated: CuratedCanonicalDocument,
): void => {
  const document = parseCanonicalDocument(filePath)
  for (const [key, expected] of Object.entries(curated.requiredIdentity)) {
    if (document.frontmatter[key] !== expected) {
      fail(`${curated.path} does not match curated requiredIdentity.${key}.`)
    }
  }
  if (canonicalDocumentSha256(document.frontmatter, document.body) !== curated.approvedDocumentSha256) {
    fail(`${curated.path} does not match its approvedDocumentSha256.`)
  }
}

export const expectedStudioPublicDocuments = (options: StudioMigrationOptions): ExpectedCanonicalDocument[] => {
  if (!isTimestamp(options.now)) fail('--now must be an ISO-8601 timestamp.')
  const projects = projectDocuments(
    options.studioRoot,
    options.contentDirectory,
    options.allowNewProjectIds,
    options.now,
  )
  const atlas = atlasDocuments(options.studioRoot)
  const documents = [...projects, ...atlas].sort((left, right) => left.relativePath.localeCompare(right.relativePath))
  if (documents.length !== 44) fail(`expected 44 canonical documents, found ${documents.length}.`)
  validateCanonicalIdentityCollisions(documents, options.contentDirectory)
  return documents
}

const documentMatches = (filePath: string, expected: ExpectedCanonicalDocument): boolean => {
  const actual = parseCanonicalDocument(filePath)
  return stableJson(actual.frontmatter) === stableJson(expected.frontmatter) && actual.body === expected.body
}

export const migrateStudioPublicContent = (options: StudioMigrationOptions): StudioMigrationResult => {
  const documents = expectedStudioPublicDocuments(options)
  const created: string[] = []
  const checked: string[] = []
  const curated: string[] = []
  const reconciled: string[] = []
  const curatedCanonicalDocuments = readCuratedCanonicalDocuments(options.contentDirectory)
  const expectedPaths = new Set(documents.map((document) => document.relativePath))
  for (const curatedPath of curatedCanonicalDocuments.keys()) {
    if (!expectedPaths.has(curatedPath)) {
      fail(`curation manifest names a document outside this Studio migration: ${curatedPath}`)
    }
  }
  for (const document of documents) {
    const filePath = path.join(options.contentDirectory, document.relativePath)
    const curatedDocument = curatedCanonicalDocuments.get(document.relativePath)
    if (fs.existsSync(filePath)) {
      if (curatedDocument) {
        validateCuratedCanonicalDocument(filePath, curatedDocument)
        curated.push(document.relativePath)
        continue
      }
      if (!documentMatches(filePath, document)) {
        if (options.reconcileExistingAtlas && document.frontmatter.type === 'log') {
          atomicWrite(filePath, formatCanonicalDocument(document.frontmatter, document.body))
          reconciled.push(document.relativePath)
          continue
        }
        fail(`canonical document differs from its expected Studio migration result: ${document.relativePath}`)
      }
      checked.push(document.relativePath)
      continue
    }
    if (curatedDocument) {
      fail(`approved curated canonical document is missing: ${document.relativePath}`)
    }
    if (!options.allowNewProjectIds) {
      fail(`canonical document is missing: ${document.relativePath}`)
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    atomicWrite(filePath, formatCanonicalDocument(document.frontmatter, document.body))
    created.push(document.relativePath)
  }
  return { documents, created, checked, curated, reconciled }
}
