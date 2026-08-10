import { describe, expect, it } from 'bun:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const repositoryRoot = path.resolve(import.meta.dir, '..')
const bun = process.execPath

const run = (script: string, args: string[], cwd: string) =>
  spawnSync(bun, [path.join(repositoryRoot, 'scripts', script), ...args], {
    cwd,
    encoding: 'utf8',
  })

const parseDocument = (filePath: string) => {
  const raw = fs.readFileSync(filePath, 'utf8')
  const closing = raw.indexOf('\n---\n', 4)
  return {
    data: Bun.YAML.parse(raw.slice(4, closing)) as Record<string, unknown>,
    body: raw.slice(closing + 5),
  }
}

describe('content CLI', () => {
  it('creates, variants, updates, and validates canonical documents', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'threelight-content-cli-'))
    fs.mkdirSync(path.join(root, 'content'))
    try {
      const create = run(
        'create-content-document.ts',
        ['--path', 'content/research', '--type', 'research', '--slug', 'same-title', '--language', 'ko', '--title', '같은 제목', '--summary', '첫 번째 문서'],
        root,
      )
      expect(create.status).toBe(0)
      const firstFile = fs.readdirSync(path.join(root, 'content', 'research'))[0]
      expect(firstFile).toMatch(/^same-title--[A-Za-z0-9]{8}\.ko\.md$/)
      const firstPath = path.join(root, 'content', 'research', firstFile)
      const first = parseDocument(firstPath)
      expect(first.data.createdAt).toBe(first.data.updatedAt)

      const createSecond = run(
        'create-content-document.ts',
        ['--path', 'content/research', '--type', 'research', '--slug', 'same-title', '--language', 'ko', '--title', '같은 제목', '--summary', '두 번째 문서'],
        root,
      )
      expect(createSecond.status).toBe(0)
      expect(fs.readdirSync(path.join(root, 'content', 'research')).length).toBe(2)

      const variant = run(
        'create-content-variant.ts',
        ['--source', path.relative(root, firstPath), '--language', 'en', '--title', 'Same title', '--summary', 'A separate English original'],
        root,
      )
      expect(variant.status).toBe(0)
      const englishPath = path.join(root, 'content', 'research', firstFile.replace('.ko.md', '.en.md'))
      const english = parseDocument(englishPath)
      expect(english.data.id).toBe(first.data.id)
      expect(english.data.slug).toBe(first.data.slug)
      expect(english.body).toBe('')

      const lines = run('list-content-lines.ts', ['--file', path.relative(root, firstPath)], root)
      expect(lines.status).toBe(0)
      const hash = lines.stdout.match(/body-sha256: ([a-f0-9]{64})/)?.[1]
      expect(hash).toBeDefined()
      const snippet = path.join(root, 'replacement.md')
      fs.writeFileSync(snippet, '첫 문단입니다.\n\n둘째 문단입니다.\n', 'utf8')
      const update = run(
        'update-content-document.ts',
        ['--file', path.relative(root, firstPath), '--start-line', '1', '--end-line', '0', '--content-file', snippet, '--expected-body-sha256', hash as string],
        root,
      )
      expect(update.status).toBe(0)
      const updated = parseDocument(firstPath)
      expect(updated.data.createdAt).toBe(first.data.createdAt)
      expect(updated.body).toBe('첫 문단입니다.\n\n둘째 문단입니다.\n')

      const stale = run(
        'update-content-document.ts',
        ['--file', path.relative(root, firstPath), '--start-line', '1', '--end-line', '1', '--content-file', snippet, '--expected-body-sha256', '0'.repeat(64)],
        root,
      )
      expect(stale.status).not.toBe(0)
      expect(parseDocument(firstPath).body).toBe(updated.body)

      const check = run('check-content.ts', [], root)
      expect(check.status).toBe(0)
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
})
