import { describe, expect, it } from 'bun:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import {
  canonicalDocumentSha256,
  formatCanonicalDocument,
  parseCanonicalDocument,
} from '../scripts/lib/content'
import {
  migrateStudioPublicContent,
  renderProjectSections,
  supportedProjectSectionComponents,
} from '../scripts/lib/studio-public-content'

const localized = (value: string) => ({ ko: `KO ${value}`, en: `EN ${value}` })

const writeJson = (filePath: string, value: unknown) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify(value), 'utf8')
}

const curatedEntry = (contentDirectory: string, filePath: string) => {
  const document = parseCanonicalDocument(filePath)
  return {
    path: path.relative(contentDirectory, filePath),
    reason: 'Public redaction fixture',
    requiredIdentity: {
      id: document.frontmatter.id,
      slug: document.frontmatter.slug,
      type: document.frontmatter.type,
      language: document.frontmatter.language,
      createdAt: document.frontmatter.createdAt,
    },
    approvedDocumentSha256: canonicalDocumentSha256(document.frontmatter, document.body),
  }
}

const createStudioFixture = (root: string) => {
  const projectsDirectory = path.join(root, '_docs/projects')
  const detail = (slug: string) => ({
    identity: { uid: `internal-${slug}`, slug },
    recordMeta: {
      createdAt: '2026-06-06T00:00:00+09:00',
      updatedAt: '2026-06-18T00:00:00+09:00',
    },
    route: `/projects/${slug}`,
    sections: [
      {
        component: 'detail-header',
        content: {
          title: localized(`${slug} title`),
          description: localized(`${slug} description`),
          period: '2026.06 — PRESENT',
          tags: ['React / TypeScript', 'Open Source Prep'],
          logo: { src: '/rendium-logo.png', alt: 'Local logo' },
        },
      },
      { component: 'section-title', content: { title: localized('Overview') } },
      { component: 'prose-markdown', content: { markdown: localized('Source **Markdown** body.') } },
      { component: 'detail-footer', content: { meta: 'PROJECT_CONTEXT', accent: 'blue' } },
    ],
  })

  writeJson(path.join(projectsDirectory, 'portfolio.json'), {
    sections: [
      {
        component: 'timeline',
        content: {
          entries: ['mapbridge', 'threelight-studio', 'rendium', 'miridih'].map((id) => ({
            kind: 'featured',
            id,
            title: { kind: 'text', value: id },
            description: localized(`${id} timeline description`),
            tags: ['Next.js', 'Share UX'],
            ...(id === 'mapbridge' ? { liveLink: { href: 'https://mapbridge.example.com' } } : {}),
          })),
        },
      },
    ],
  })
  for (const slug of ['threelight-studio', 'rendium', 'miridih']) {
    writeJson(path.join(projectsDirectory, 'details', `${slug}.json`), detail(slug))
  }

  const atlasTypes = ['narrative', 'concept', 'diagram', 'insight', 'note']
  for (let index = 1; index <= 18; index += 1) {
    const publicId = `A00000${String(index).padStart(2, '0')}`
    const format = index === 6 ? 'text' : index === 7 ? 'mermaid' : index === 8 ? 'code' : 'markdown'
    const body = format === 'mermaid'
      ? 'flowchart LR\nA --> B'
      : format === 'code'
        ? 'const editor = true'
        : `episode ${index} body with [source](https://example.com) and [Lab](/lab/algorithm).  `
    writeJson(path.join(root, '_docs/world/episodes/frontend-systems', `episode-${index}-${publicId}.json`), {
      identity: { uid: `internal-${index}`, slug: `episode-${index}`, publicId },
      summary: localized(`episode ${index} summary [Lab](/lab/algorithm)`),
      recordMeta: {
        realDate: '2026-06-01',
        atlasTime: localized('Atlas time'),
        actualWork: localized('Actual work'),
        remainingCost: localized('Remaining cost'),
        relatedLayers: ['surface'],
        documentCreatedAt: '2026-06-01T01:00:00+09:00',
        documentUpdatedAt: '2026-06-02T01:00:00+09:00',
      },
      relatedNodeUids: [],
      appliedProjectLabels: ['ThreeLight Studio Body'],
      roadmap: {
        title: localized(`episode ${index} title [Lab](/lab/algorithm)`),
        description: localized(`episode ${index} description`),
        narrative: localized(`episode ${index} narrative`),
        kind: 'incident',
        status: 'completed',
        difficulty: 3,
        tags: ['Incident', 'Design System'],
        type: 'Narrative Note',
        order: index,
      },
      blocks: [
        {
          id: 'incident',
          type: index === 6 ? 'future-type' : atlasTypes[(index - 1) % atlasTypes.length],
          format,
          title: localized('Incident'),
          body: localized(body),
        },
      ],
    })
  }
}

describe('Studio public-content migration', () => {
  it('renders every currently supported project section and rejects unknown components', () => {
    const sections = [...supportedProjectSectionComponents].map((component) => {
      if (component === 'detail-header') {
        return { component, content: { description: localized('header description'), logo: { src: '/rendium-logo.png' } } }
      }
      if (component === 'section-title') return { component, content: { title: localized('Section') } }
      if (component === 'mermaid-diagram') {
        return { component, content: { title: localized('Diagram'), chart: localized('flowchart LR\nA --> B') } }
      }
      if (component === 'prose-markdown') return { component, content: { markdown: localized('**Prose**') } }
      if (component === 'detail-footer') return { component, content: { meta: 'FOOTER' } }
      return { component, content: { items: [{ title: localized(component), description: localized('Card description') }] } }
    })

    const rendered = renderProjectSections(sections, 'ko')
    expect(rendered).toContain('KO header description')
    expect(rendered).toContain('```mermaid')
    expect(rendered).toContain('KO Card description')
    expect(rendered).not.toContain('/rendium-logo.png')
    expect(() => renderProjectSections([{ component: 'unknown-component', content: {} }], 'ko')).toThrow(
      'unsupported project section component',
    )
  })

  it('creates a stable, bilingual 44-document snapshot, flattens Atlas types, and validates curated snapshots', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'threelight-studio-migration-'))
    const studioRoot = path.join(root, 'studio')
    const contentDirectory = path.join(root, 'content-repository', 'content')
    try {
      createStudioFixture(studioRoot)
      const options = {
        studioRoot,
        contentDirectory,
        now: '2026-08-11T12:00:00.000+09:00',
      }
      const collisionPath = path.join(contentDirectory, 'articles', 'foreign--A0000001.ko.md')
      fs.mkdirSync(path.dirname(collisionPath), { recursive: true })
      fs.writeFileSync(
        collisionPath,
        [
          '---',
          'id: A0000001',
          'slug: foreign',
          'type: article',
          'language: ko',
          'title: Foreign',
          'summary: Collision fixture',
          'createdAt: "2026-08-11T12:00:00.000+09:00"',
          'updatedAt: "2026-08-11T12:00:00.000+09:00"',
          'status: draft',
          '---',
          'Body',
          '',
        ].join('\n'),
        'utf8',
      )
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: true })).toThrow(
        'canonical ID A0000001 is already used',
      )
      fs.rmSync(collisionPath)
      const first = migrateStudioPublicContent({ ...options, allowNewProjectIds: true })
      expect(first.created).toHaveLength(44)
      expect(first.checked).toHaveLength(0)

      const mapbridgeFiles = fs.readdirSync(path.join(contentDirectory, 'projects')).filter((fileName) => fileName.startsWith('mapbridge--'))
      expect(mapbridgeFiles).toHaveLength(2)
      const ko = parseCanonicalDocument(path.join(contentDirectory, 'projects', mapbridgeFiles.find((fileName) => fileName.endsWith('.ko.md')) as string))
      const en = parseCanonicalDocument(path.join(contentDirectory, 'projects', mapbridgeFiles.find((fileName) => fileName.endsWith('.en.md')) as string))
      expect(ko.frontmatter.id).toBe(en.frontmatter.id)
      expect(ko.frontmatter.topics).toEqual(['next-js', 'share-ux'])
      expect(ko.body).toContain('<https://mapbridge.example.com>')

      const atlas = parseCanonicalDocument(path.join(contentDirectory, 'logs', 'episode-1--A0000001.ko.md'))
      expect(atlas.frontmatter.id).toBe('A0000001')
      expect(atlas.frontmatter.date).toBe('2026-06-01')
      expect(atlas.frontmatter.status).toBe('published')
      expect(atlas.frontmatter.series).toBe('threelight-studio-evolution')
      expect(atlas.frontmatter.atlas).toMatchObject({
        territory: 'frontend-systems',
        roadmap: { order: 1, narrative: 'KO episode 1 narrative' },
        blocks: [{ id: 'incident', type: 'narrative', format: 'markdown' }],
      })
      expect(atlas.frontmatter.title).toContain('https://threelight-studio.com/lab/algorithm')
      expect(atlas.frontmatter.summary).toContain('https://threelight-studio.com/lab/algorithm')
      expect(atlas.body).toContain('[Lab](https://threelight-studio.com/lab/algorithm)')
      expect(atlas.body).not.toMatch(/[ \t]+\n/)
      expect(atlas.body).toContain('<!-- threelight-atlas-block:incident -->')
      for (let index = 1; index <= 5; index += 1) {
        const typedAtlas = parseCanonicalDocument(
          path.join(contentDirectory, 'logs', `episode-${index}--A00000${String(index).padStart(2, '0')}.ko.md`),
        )
        expect(typedAtlas.body).toContain('## KO Incident')
      }
      const mermaidAtlas = parseCanonicalDocument(path.join(contentDirectory, 'logs', 'episode-7--A0000007.ko.md'))
      const codeAtlas = parseCanonicalDocument(path.join(contentDirectory, 'logs', 'episode-8--A0000008.ko.md'))
      expect(mermaidAtlas.body).toContain('```mermaid')
      expect(codeAtlas.body).toContain('```\nKO const editor = true')

      const legacyAtlasPath = path.join(contentDirectory, 'logs', 'episode-1--A0000001.ko.md')
      const legacyAtlas = parseCanonicalDocument(legacyAtlasPath)
      const legacyFrontmatter = { ...legacyAtlas.frontmatter }
      delete legacyFrontmatter.atlas
      fs.writeFileSync(
        legacyAtlasPath,
        formatCanonicalDocument(
          legacyFrontmatter,
          legacyAtlas.body.replace(/<!-- threelight-atlas-block:[^\n]+ -->\n\n/g, ''),
        ),
        'utf8',
      )
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow(
        'canonical document differs',
      )
      const reconciled = migrateStudioPublicContent({
        ...options,
        allowNewProjectIds: false,
        reconcileExistingAtlas: true,
      })
      expect(reconciled.reconciled).toEqual(['logs/episode-1--A0000001.ko.md'])
      const restoredAtlas = parseCanonicalDocument(legacyAtlasPath)
      expect(restoredAtlas.frontmatter.id).toBe('A0000001')
      expect(restoredAtlas.frontmatter.date).toBe('2026-06-01')
      expect(restoredAtlas.body).toContain('KO episode 1 body')
      expect(restoredAtlas.body).toContain('<!-- threelight-atlas-block:incident -->')

      const check = migrateStudioPublicContent({ ...options, allowNewProjectIds: false })
      expect(check.created).toHaveLength(0)
      expect(check.checked).toHaveLength(44)

      fs.appendFileSync(path.join(contentDirectory, 'logs', 'episode-1--A0000001.ko.md'), 'Divergent edit\n', 'utf8')
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow(
        'canonical document differs',
      )
      const curatedFilePath = path.join(contentDirectory, 'logs', 'episode-1--A0000001.ko.md')
      const approvedCuratedText = fs.readFileSync(curatedFilePath, 'utf8')
      const curationPath = path.join(root, 'content-repository', 'migrations', 'studio-public-content-curation.json')
      fs.mkdirSync(path.dirname(curationPath), { recursive: true })
      fs.writeFileSync(
        curationPath,
        JSON.stringify({
          curatedCanonicalDocuments: [curatedEntry(contentDirectory, curatedFilePath)],
        }),
        'utf8',
      )
      const curated = migrateStudioPublicContent({ ...options, allowNewProjectIds: false })
      expect(curated.checked).toHaveLength(43)
      expect(curated.curated).toEqual(['logs/episode-1--A0000001.ko.md'])
      fs.appendFileSync(curatedFilePath, 'Unapproved edit\n', 'utf8')
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow(
        'approvedDocumentSha256',
      )
      fs.writeFileSync(curatedFilePath, approvedCuratedText, 'utf8')
      fs.writeFileSync(curatedFilePath, approvedCuratedText.replace('id: "A0000001"', 'id: "Z0000001"'), 'utf8')
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow(
        'requiredIdentity.id',
      )
      fs.writeFileSync(curatedFilePath, approvedCuratedText, 'utf8')
      fs.unlinkSync(curatedFilePath)
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: true })).toThrow(
        'approved curated canonical document is missing',
      )
      const duplicateEntry = curatedEntry(contentDirectory, path.join(contentDirectory, 'logs', 'episode-2--A0000002.ko.md'))
      fs.writeFileSync(
        curationPath,
        JSON.stringify({ curatedCanonicalDocuments: [duplicateEntry, duplicateEntry] }),
        'utf8',
      )
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow('duplicates')
      fs.writeFileSync(
        curationPath,
        JSON.stringify({
          curatedCanonicalDocuments: [{ ...duplicateEntry, approvedDocumentSha256: 'not-a-hash' }],
        }),
        'utf8',
      )
      expect(() => migrateStudioPublicContent({ ...options, allowNewProjectIds: false })).toThrow(
        'must be a lowercase SHA-256 digest',
      )
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })

  it('rejects unsupported Atlas block formats', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'threelight-studio-atlas-format-'))
    try {
      const studioRoot = path.join(root, 'studio')
      const contentDirectory = path.join(root, 'content-repository', 'content')
      createStudioFixture(studioRoot)
      const sourcePath = path.join(studioRoot, '_docs/world/episodes/frontend-systems/episode-1-A0000001.json')
      const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
      source.blocks[0].format = 'unknown'
      fs.writeFileSync(sourcePath, JSON.stringify(source), 'utf8')
      expect(() => migrateStudioPublicContent({
        studioRoot,
        contentDirectory,
        allowNewProjectIds: true,
        now: '2026-08-11T12:00:00.000+09:00',
      })).toThrow('unsupported Atlas block format unknown')
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })

  it('rejects invalid topic and series values during canonical validation', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'threelight-invalid-topics-'))
    try {
      fs.mkdirSync(path.join(root, 'content', 'projects'), { recursive: true })
      fs.writeFileSync(
        path.join(root, 'content', 'projects', 'invalid--AaBbCcDd.ko.md'),
        [
          '---',
          'id: AaBbCcDd',
          'slug: invalid',
          'type: project',
          'language: ko',
          'title: Invalid',
          'summary: Invalid topic fixture',
          'createdAt: "2026-08-11T12:00:00.000+09:00"',
          'updatedAt: "2026-08-11T12:00:00.000+09:00"',
          'status: active',
          'topics:',
          '- Invalid Topic',
          'series: Invalid Series',
          '---',
          'Body',
          '',
        ].join('\n'),
        'utf8',
      )
      const repositoryRoot = path.resolve(import.meta.dir, '..')
      const result = spawnSync(process.execPath, [path.join(repositoryRoot, 'scripts/check-content.ts')], {
        cwd: root,
        encoding: 'utf8',
      })
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain('topics must be an array of lowercase kebab-case strings')
      expect(result.stderr).toContain('series must be a lowercase kebab-case string')
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })

  it('rejects Atlas documents whose block anchors do not match their metadata', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'threelight-invalid-atlas-anchor-'))
    try {
      const contentDirectory = path.join(root, 'content', 'logs')
      fs.mkdirSync(contentDirectory, { recursive: true })
      fs.writeFileSync(
        path.join(contentDirectory, 'atlas--AaBbCcDd.ko.md'),
        [
          '---',
          'id: AaBbCcDd',
          'slug: atlas',
          'type: log',
          'language: ko',
          'title: Atlas',
          'summary: Atlas anchor fixture',
          'createdAt: "2026-08-11T12:00:00+09:00"',
          'updatedAt: "2026-08-11T12:00:00+09:00"',
          'status: published',
          'date: "2026-08-11"',
          'series: threelight-studio-evolution',
          'atlas:',
          '  territory: frontend-systems',
          '  roadmap:',
          '    kind: incident',
          '    status: completed',
          '    difficulty: 1',
          '    type: Narrative Note',
          '    order: 1',
          '    tags: [Incident]',
          '    narrative: Narrative',
          '  record:',
          '    atlasTime: Time',
          '    actualWork: Work',
          '    remainingCost: Cost',
          '    relatedLayers: [surface]',
          '  relatedDocuments: []',
          '  appliedProjectLabels: []',
          '  blocks:',
          '    - id: expected-block',
          '      type: narrative',
          '      format: markdown',
          '---',
          '<!-- threelight-atlas-block:wrong-block -->',
          '',
          '## Block',
          '',
          'Body',
          '',
        ].join('\n'),
        'utf8',
      )
      const repositoryRoot = path.resolve(import.meta.dir, '..')
      const result = spawnSync(process.execPath, [path.join(repositoryRoot, 'scripts/check-content.ts')], {
        cwd: root,
        encoding: 'utf8',
      })
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain('Atlas block anchors must follow atlas.blocks order')

      fs.writeFileSync(
        path.join(contentDirectory, 'atlas--AaBbCcDd.ko.md'),
        [
          '---',
          'id: AaBbCcDd',
          'slug: atlas',
          'type: log',
          'language: ko',
          'title: Atlas',
          'summary: Missing metadata fixture',
          'createdAt: "2026-08-11T12:00:00+09:00"',
          'updatedAt: "2026-08-11T12:00:00+09:00"',
          'status: published',
          'date: "2026-08-11"',
          'series: threelight-studio-evolution',
          '---',
          'Body',
          '',
        ].join('\n'),
        'utf8',
      )
      const missingMetadataResult = spawnSync(
        process.execPath,
        [path.join(repositoryRoot, 'scripts/check-content.ts')],
        { cwd: root, encoding: 'utf8' },
      )
      expect(missingMetadataResult.status).not.toBe(0)
      expect(missingMetadataResult.stderr).toContain(
        'threelight-studio-evolution logs must declare atlas metadata',
      )
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
})
