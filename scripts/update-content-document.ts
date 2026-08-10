import fs from 'node:fs'
import path from 'node:path'
import {
  atomicWrite,
  bodyToLines,
  formatCanonicalDocument,
  linesToBody,
  localIsoTimestamp,
  parseCanonicalDocument,
  parseFlags,
  readUtf8,
  relativeToWorkspace,
  requireFlag,
  resolveContentFile,
  sha256,
  updateTimestampFrontmatter,
} from './lib/content'

const integerFlag = (value: string, name: string): number => {
  if (!/^\d+$/.test(value)) throw new Error(`--${name} must be a non-negative integer.`)
  return Number(value)
}

const readSnippet = (input: string): string => {
  const filePath = path.resolve(process.cwd(), input)
  if (!fs.existsSync(filePath)) throw new Error(`Snippet file not found: ${input}`)
  return readUtf8(filePath).replace(/\r\n/g, '\n')
}

const main = () => {
  const flags = parseFlags(process.argv.slice(2))
  const filePath = resolveContentFile(requireFlag(flags, 'file'))
  const startLine = integerFlag(requireFlag(flags, 'start-line'), 'start-line')
  const endLine = integerFlag(requireFlag(flags, 'end-line'), 'end-line')
  const expectedHash = requireFlag(flags, 'expected-body-sha256')
  const snippet = readSnippet(requireFlag(flags, 'content-file'))
  const document = parseCanonicalDocument(filePath)

  if (sha256(document.body) !== expectedHash) {
    throw new Error('Body hash does not match. Run content:lines again before updating.')
  }
  if (typeof document.frontmatter.createdAt !== 'string') {
    throw new Error(`${document.relativePath} is missing immutable createdAt metadata.`)
  }

  const bodyLines = bodyToLines(document.body)
  const replacementLines = bodyToLines(snippet)
  const isInsertion = endLine === startLine - 1
  const isReplacement = startLine >= 1 && endLine >= startLine && endLine <= bodyLines.length
  const validInsertion = isInsertion && startLine >= 1 && startLine <= bodyLines.length + 1
  if (!isReplacement && !validInsertion) {
    throw new Error(`Invalid body range ${startLine}:${endLine} for ${bodyLines.length} body lines.`)
  }

  const removedCount = validInsertion ? 0 : endLine - startLine + 1
  bodyLines.splice(startLine - 1, removedCount, ...replacementLines)
  const timestamp = localIsoTimestamp()
  const nextFrontmatter = updateTimestampFrontmatter(document.frontmatterText, timestamp)
  const nextText = `---\n${nextFrontmatter}\n---\n${linesToBody(bodyLines)}`
  atomicWrite(filePath, nextText)

  console.log(`Updated ${relativeToWorkspace(filePath)} body range ${startLine}:${endLine}`)
  console.log(`updatedAt: ${timestamp}`)
}

try {
  main()
} catch (error) {
  console.error(`content:update failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
