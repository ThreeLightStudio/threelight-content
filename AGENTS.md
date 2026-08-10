# Working in ThreeLight Content

## Purpose

This repository is a public, canonical, text-first source for ThreeLight
content. It serves multiple possible consumers, including ThreeLight Studio,
publishing channels, and future Agent/MCP tooling. No consumer owns the
content model.

## Where canonical content lives

- Author canonical documents in `content/` as Markdown with YAML frontmatter.
- Follow `schema/content-convention.md` before adding or changing metadata.
- A future `catalog/` may provide a derived discovery index. If it exists,
  consult it first to find relevant documents, then read the referenced
  canonical Markdown. Do not treat a catalog as a second place to author
  facts.

## Authoring rules

- Preserve stable `id` values once a document exists.
- Treat `id` as an immutable 8-character Base62 canonical identity and
  `slug` as its human-readable, lowercase kebab-case repository label.
- Keep filenames in the form `<slug>--<id>.<language>.md`. A work's language
  variants share the same `id` and `slug`; `(id, language)` is unique.
- Declare a natural-language document's `language` explicitly; do not infer it
  from a title or body.
- Use `bun run content:new` for a new work and `bun run content:variant` for a
  new locale variant. Do not manually assign a new `id`.
- Use `bun run content:lines` followed by `bun run content:update` for body
  changes. Supply the current body hash and let the command update `updatedAt`.
  Never alter `createdAt`; do not set `publishedAt` without evidence of an
  actual publication.
- Let the frontmatter express a document's meaning. Paths and consumer routes
  are organizational conveniences, not the semantic source of truth.
- Add only facts supported by the document's source material. Do not infer
  missing metadata, invent a status/date/topic, or manufacture fields outside
  the convention.
- If information is insufficient, leave an optional field out and request or
  record the missing source rather than guessing.
- Keep projection metadata optional and consumer-neutral. It may state an
  intended target, but must not encode a consumer's UI or route structure.

## Repository boundary

This is not a large-asset repository. Keep versioned material text-first:
Markdown, YAML, JSON, schemas, and small textual metadata. Link externally to
large images, video, design originals, and other binary assets.

Do not claim that an MCP, API, publishing integration, generated catalog, or
other consumer system exists unless it has actually been added to this
repository.
