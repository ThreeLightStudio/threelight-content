# Initial content convention

This convention defines the smallest shared authoring model for canonical
documents. It is intentionally a convention document, not a finished TDM or
an application-specific schema. Expand it only when repeated real content
needs demonstrate a missing field or constraint.

## Document location

Canonical documents live beneath `content/` and use Markdown (`.md`). Grouping
them in a directory such as `content/articles/` is an authoring convenience;
the `type` in frontmatter carries the semantic classification. Create another
directory only when it contains real content.

Use this filename form:

```text
<slug>--<id>.<language>.md
```

For example, `research-as-product--d0tP3397.ko.md` is the Korean variant of a
work with canonical ID `d0tP3397`. The filename is neither the title nor a
consumer route. It may be renamed when the repository label needs to improve,
but `id` never changes.

## Frontmatter

Every canonical document begins with YAML frontmatter.

```yaml
---
# Required identity
id: d0tP3397
slug: research-as-product
type: article
language: en
title: A canonical source for public content

# Required content metadata
summary: A concise description that is useful without reading the full body.
createdAt: "2026-08-11T09:00:00.000+09:00"
updatedAt: "2026-08-11T09:00:00.000+09:00"
status: draft

# Optional content metadata: include only when known and useful
publishedAt: "2026-08-12T09:00:00.000+09:00"
topics:
  - content-architecture

# Optional projection metadata: intended use, never source ownership
projections:
  publisher:
    targets:
      - medium
---
```

### Required identity

| Field | Rule |
| --- | --- |
| `id` | Stable, repository-wide unique 8-character Base62 identifier. The CLI generates it; never change it to reflect a file move, title edit, or new consumer. |
| `slug` | Lowercase kebab-case repository label. It is readable but not the actual identity and does not need to match the title. |
| `type` | A concise semantic kind such as `article`, `project`, `research`, or `log`. Add a new kind only when it describes a real document. |
| `language` | BCP 47 language tag for the document body, such as `ko` or `en`. A translation is a separate authored document; do not infer or generate one. |
| `title` | Human-readable title. |

### Required content metadata

| Field | Rule |
| --- | --- |
| `summary` | Short reusable description of the document's content. It must remain meaningful to a consumer that does not load the body. |
| `createdAt` | Immutable ISO 8601 timestamp with timezone. `content:new` and `content:variant` generate it automatically. |
| `updatedAt` | ISO 8601 timestamp with timezone. It starts equal to `createdAt` and `content:update` changes it only after a successful body write. |
| `status` | Document lifecycle state, such as `draft`, `active`, `published`, or `archived`. |

### Optional content metadata

| Field | Rule |
| --- | --- |
| `date` | A meaningful ISO 8601 calendar date string (`"YYYY-MM-DD"`). Quote it so every YAML consumer receives the same string value. Omit when no single date is known. |
| `publishedAt` | Exact ISO 8601 timestamp including timezone, when precise public release ordering is meaningful. Use this instead of `date`, not alongside it. |
| `topics` | A list of concise, reusable lowercase kebab-case labels. Omit rather than invent labels. |
| `series` | One lowercase kebab-case editorial grouping for a deliberately connected set of documents. Use it when consumers need to render the set together; do not use it to duplicate a type-specific category. |

### Language variants

Language variants are independently authored documents, not automatic
translations. They share `id`, `slug`, `type`, and type-specific metadata;
their `language`, title, summary, body, status, and timestamps may differ.
The repository accepts one document for each `(id, language)` pair.

Create a new work with `bun run content:new`. To add a language variant, use
`bun run content:variant -- --source <existing-file> ...` so the CLI carries
forward the shared identity rather than creating a second work.

## Type-specific metadata

Use a nested mapping only when a semantic field repeats for real documents of
one type and does not apply generally. The first such mapping is `research`,
introduced while migrating Studio Research records:

```yaml
research:
  category: foundation
  stage: current-model
```

`category` preserves the research grouping, and `stage` preserves the current
state of a research model. These are content semantics, not Studio route or
component settings. Do not add Studio record IDs, UI labels, or route paths.

### Atlas log metadata

Published Atlas records use `type: log` and `series:
threelight-studio-evolution`. Their `atlas` mapping keeps the editorial and
record semantics that cannot be recovered from a generic Markdown body:

```yaml
atlas:
  territory: frontend-systems
  roadmap:
    kind: incident
    status: completed
    difficulty: 3
    type: Narrative Note
    order: 1
    tags: [Incident, Branding]
    narrative: A concise record-specific introduction.
  record:
    atlasTime: The Atlas time context for this record.
    actualWork: The concrete work represented by this record.
    remainingCost: The known remaining cost or follow-up.
    relatedLayers: [surface, display]
  relatedDocuments: [QZL4K7a4]
  appliedProjectLabels: [ThreeLight Studio Body]
  blocks:
    - id: incident-001-narrative
      type: narrative
      format: markdown
```

`territory`, roadmap structure, related layers, related document IDs, and
block IDs/types/formats are shared by language variants. The narrative,
record text, and applied-project labels may be language-specific. Each block
in the body begins with `<!-- threelight-atlas-block:<id> -->`; this is a
stable structural marker, not a Studio route or component instruction.

### Research document body

For `type: research`, use the established heading shown for each semantic
section. The heading is the stable, human-readable representation of the
source section ID; consumers must not infer a different section meaning from
its prose.

| Source section ID | Markdown heading |
| --- | --- |
| `core-question` | `Core Question` |
| `why-this-question-matters` | `Why This Question Matters` |
| `observation` | `Observation` |
| `pattern` | `Pattern` |
| `current-hypothesis` | `Current Hypothesis` |
| `supporting-evidence` | `Supporting Evidence` |
| `current-model` | `Current Model` |
| `limitations` | `Limitations` |
| `open-questions` | `Open Questions` |
| `current-reflection` | `Current Reflection` |
| `next-research` | `Next Research` |

Keep sections in their authored order. The first ten headings are the current
Research shape; `Current Reflection` is optional and appears only when it is
authored in the source. Preserve each source paragraph as a separate Markdown
paragraph and do not add missing sections.

### Projection metadata

`projections` is an optional mapping keyed by a consumer capability, such as
`publisher`. Its contents state intended use only. It may contain
consumer-specific configuration when a real consumer needs it, but canonical
identity and content facts stay at the top level.

For example, the following makes an article eligible for a future Medium
publisher without requiring any Studio route or application code:

```yaml
projections:
  publisher:
    targets: [medium]
```

This declaration does not mean a Medium integration exists or that the
document has been published.

## Body updates

Use the content commands for body edits so metadata cannot become stale:

1. Run `bun run content:lines -- --file <file>` to receive body-relative line
   numbers and the current `body-sha256`.
2. Save the replacement Markdown in a UTF-8 snippet file outside the canonical
   content tree.
3. Run `bun run content:update` with the file, inclusive line range, snippet,
   and exact body hash.

The update command replaces one contiguous body range. A range with
`end-line = start-line - 1` inserts before the start line; `1:0` inserts into
an empty body. If the hash is stale or the range is invalid, it writes nothing.
On success it changes only the selected body lines and `updatedAt`; it never
changes `id`, `createdAt`, or `publishedAt`.

## Body and assets

Write the document body in ordinary, human-readable Markdown. Consumers may
derive structured representations from the body and its frontmatter later;
do not maintain a separate agent-only version of the same facts.

Use external URLs for images, video, and design assets. Do not add large
binary assets, generated render output, or application bundles to this
repository.

## Future catalog

When content volume makes full-document discovery costly, add a catalog as a
derived index of identifiers, paths, summaries, and metadata needed for
selection. Generate or validate it from document frontmatter. Until there is a
concrete consumer requirement, there is no catalog to maintain.
