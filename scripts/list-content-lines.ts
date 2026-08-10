import {
  bodyToLines,
  canonicalDocumentSha256,
  parseCanonicalDocument,
  parseFlags,
  requireFlag,
  resolveContentFile,
  sha256,
} from './lib/content'

const main = () => {
  const flags = parseFlags(process.argv.slice(2))
  const document = parseCanonicalDocument(resolveContentFile(requireFlag(flags, 'file')))
  const lines = bodyToLines(document.body)

  console.log(`file: ${document.relativePath}`)
  console.log(`body-sha256: ${sha256(document.body)}`)
  console.log(`document-sha256: ${canonicalDocumentSha256(document.frontmatter, document.body)}`)
  console.log(`body-lines: ${lines.length}`)
  if (lines.length === 0) {
    console.log('body is empty; use --start-line 1 --end-line 0 to insert the first content.')
    return
  }
  lines.forEach((line, index) => console.log(`${String(index + 1).padStart(4, '0')}\t${line}`))
}

try {
  main()
} catch (error) {
  console.error(`content:lines failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
