import { createHash, randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export type Frontmatter = Record<string, unknown>

export interface CanonicalDocument {
  absolutePath: string
  relativePath: string
  frontmatter: Frontmatter
  frontmatterText: string
  body: string
}

const BASE62 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const MAX_RANDOM_BYTE = Math.floor(256 / BASE62.length) * BASE62.length
const ID_PATTERN = /^[A-Za-z0-9]{8}$/
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const TYPE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const LANGUAGE_PATTERN = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/
const TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/

export const contentRoot = () => path.resolve(process.cwd(), 'content')

export const isContentId = (value: string): boolean => ID_PATTERN.test(value)
export const isSlug = (value: string): boolean => SLUG_PATTERN.test(value)
export const isType = (value: string): boolean => TYPE_PATTERN.test(value)
export const isLanguage = (value: string): boolean => LANGUAGE_PATTERN.test(value)
export const isTimestamp = (value: string): boolean => TIMESTAMP_PATTERN.test(value)

export const canonicalFilename = (
  slug: string,
  id: string,
  language: string,
): string => `${slug}--${id}.${language}.md`

export const generateContentId = (length = 8): string => {
  if (!Number.isInteger(length) || length < 1) {
    throw new Error('ID length must be a positive integer.')
  }

  const result: string[] = []
  while (result.length < length) {
    for (const byte of randomBytes((length - result.length) * 2)) {
      if (byte >= MAX_RANDOM_BYTE) continue
      result.push(BASE62[byte % BASE62.length])
      if (result.length === length) break
    }
  }
  return result.join('')
}

export const localIsoTimestamp = (date = new Date()): string => {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absoluteOffset = Math.abs(offsetMinutes)
  const offsetHours = String(Math.floor(absoluteOffset / 60)).padStart(2, '0')
  const offsetRemainder = String(absoluteOffset % 60).padStart(2, '0')
  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .replace('Z', '')

  return `${localTime}${sign}${offsetHours}:${offsetRemainder}`
}

export const sha256 = (value: string): string =>
  createHash('sha256').update(value, 'utf8').digest('hex')

export const parseFlags = (argv: string[]): Map<string, string> => {
  const flags = new Map<string, string>()
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index]
    const value = argv[index + 1]
    if (!flag?.startsWith('--') || !value || value.startsWith('--')) {
      throw new Error(`Invalid arguments. Received: ${argv.join(' ')}`)
    }
    const key = flag.slice(2)
    if (flags.has(key)) throw new Error(`Duplicate argument: ${flag}`)
    flags.set(key, value)
  }
  return flags
}

export const requireFlag = (flags: Map<string, string>, name: string): string => {
  const value = flags.get(name)?.trim()
  if (!value) throw new Error(`Missing required argument: --${name}`)
  return value
}

export const optionalFlag = (
  flags: Map<string, string>,
  name: string,
  fallback: string,
): string => flags.get(name)?.trim() || fallback

const assertInside = (root: string, candidate: string, label: string): string => {
  const relative = path.relative(root, candidate)
  if (!relative || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error(`${label} must be inside content/.`)
  }
  return candidate
}

export const resolveContentDirectory = (input: string): string => {
  if (path.isAbsolute(input) || input.split(/[\\/]/).includes('..')) {
    throw new Error('--path must be a relative directory inside content/.')
  }
  return assertInside(contentRoot(), path.resolve(process.cwd(), input), '--path')
}

export const resolveContentFile = (input: string): string => {
  if (path.isAbsolute(input) || input.split(/[\\/]/).includes('..')) {
    throw new Error('--file and --source must be relative paths inside content/.')
  }
  const filePath = assertInside(contentRoot(), path.resolve(process.cwd(), input), 'File')
  if (!filePath.endsWith('.md') || !fs.existsSync(filePath)) {
    throw new Error(`Canonical Markdown file not found: ${input}`)
  }
  return filePath
}

export const relativeToWorkspace = (filePath: string): string =>
  path.relative(process.cwd(), filePath)

export const readUtf8 = (filePath: string): string => {
  const buffer = fs.readFileSync(filePath)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    throw new Error(`File is not valid UTF-8: ${relativeToWorkspace(filePath)}`)
  }
}

export const splitFrontmatter = (
  text: string,
  label: string,
): { frontmatterText: string; body: string } => {
  const lines = text.split(/(?<=\n)/)
  if (lines[0] !== '---\n') {
    throw new Error(`${label} must begin with YAML frontmatter.`)
  }
  const closingIndex = lines.findIndex((line, index) => index > 0 && line === '---\n')
  if (closingIndex === -1) throw new Error(`${label} is missing a closing frontmatter boundary.`)

  return {
    frontmatterText: lines.slice(1, closingIndex).join(''),
    body: lines.slice(closingIndex + 1).join(''),
  }
}

export const parseCanonicalDocument = (filePath: string): CanonicalDocument => {
  const text = readUtf8(filePath)
  const { frontmatterText, body } = splitFrontmatter(text, relativeToWorkspace(filePath))
  const parsed = Bun.YAML.parse(frontmatterText)
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
    throw new Error(`${relativeToWorkspace(filePath)} frontmatter must be a YAML object.`)
  }

  return {
    absolutePath: filePath,
    relativePath: relativeToWorkspace(filePath),
    frontmatter: parsed as Frontmatter,
    frontmatterText,
    body,
  }
}

const scalarYaml = (value: string | number | boolean | null): string => {
  if (value === null) return 'null'
  if (typeof value === 'string') return JSON.stringify(value)
  return String(value)
}

const yamlLines = (value: unknown, indent = 0): string[] => {
  const padding = ' '.repeat(indent)
  if (Array.isArray(value)) {
    if (value.length === 0) return [`${padding}[]`]
    return value.flatMap((item) => {
      if (item && typeof item === 'object') {
        return [`${padding}-`, ...yamlLines(item, indent + 2)]
      }
      return [`${padding}- ${scalarYaml(item as string | number | boolean | null)}`]
    })
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
      if (child && typeof child === 'object') {
        if (Array.isArray(child) && child.length === 0) return [`${padding}${key}: []`]
        if (!Array.isArray(child) && Object.keys(child).length === 0) {
          return [`${padding}${key}: {}`]
        }
        return [`${padding}${key}:`, ...yamlLines(child, indent + 2)]
      }
      return [`${padding}${key}: ${scalarYaml(child as string | number | boolean | null)}`]
    })
  }

  return [`${padding}${scalarYaml(value as string | number | boolean | null)}`]
}

export const formatCanonicalDocument = (frontmatter: Frontmatter, body = ''): string => {
  const yaml = yamlLines(frontmatter).join('\n')
  return `---\n${yaml}\n---\n${body}`
}

export const atomicWrite = (filePath: string, text: string): void => {
  const temporaryPath = path.join(
    path.dirname(filePath),
    `.${path.basename(filePath)}.${generateContentId()}.tmp`,
  )
  try {
    fs.writeFileSync(temporaryPath, text, { encoding: 'utf8', flag: 'wx' })
    fs.renameSync(temporaryPath, filePath)
  } finally {
    if (fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath)
  }
}

export const walkContentMarkdown = (directory = contentRoot()): string[] => {
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) return walkContentMarkdown(entryPath)
    return entry.isFile() && entry.name.endsWith('.md') ? [entryPath] : []
  })
}

export const bodyToLines = (body: string): string[] => {
  if (!body) return []
  const normalized = body.replace(/\r\n/g, '\n')
  const withoutTerminalNewline = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized
  return withoutTerminalNewline ? withoutTerminalNewline.split('\n') : []
}

export const linesToBody = (lines: string[]): string =>
  lines.length === 0 ? '' : `${lines.join('\n')}\n`

export const updateTimestampFrontmatter = (
  frontmatterText: string,
  timestamp: string,
): string => {
  const nextLine = `updatedAt: ${JSON.stringify(timestamp)}`
  if (/^updatedAt:\s*.*$/m.test(frontmatterText)) {
    return frontmatterText.replace(/^updatedAt:\s*.*$/m, nextLine)
  }

  const lines = frontmatterText.split('\n')
  const insertionIndex = lines.findLastIndex((line) => /^(publishedAt|date|summary):\s*/.test(line))
  lines.splice(insertionIndex === -1 ? lines.length : insertionIndex + 1, 0, nextLine)
  return lines.join('\n')
}

export const stableJson = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.keys(value as Record<string, unknown>)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson((value as Record<string, unknown>)[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

export const canonicalDocumentSha256 = (frontmatter: Frontmatter, body: string): string =>
  sha256(`${stableJson(frontmatter)}\n${body}`)
