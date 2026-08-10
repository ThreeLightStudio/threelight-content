---
id: "xjQyUWtT"
slug: "structured-json"
type: "log"
language: "en"
title: "Incident 004: Why I Chose to Write Content in JSON Instead of Markdown"
summary: "Covers the process of adopting a structured JSON (.json) schema instead of the commonly used Markdown (.md) format to manage multilingual translation data and rich block metadata statically without parsing overhead."
createdAt: "2026-05-28T04:00:00+09:00"
updatedAt: "2026-05-28T04:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "data-architecture"
  - "static-imports"
  - "type-safety"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 4
    tags:
      - "Incident"
      - "Data Architecture"
      - "Static Imports"
      - "Type Safety"
    narrative: "A memoir on dismantling familiar Markdown editors to secure zero parsing overhead and absolute static type safety in our build flow."
  record:
    atlasTime: "Studio System initial record / Content data architecture establishment stage"
    actualWork: "Analyzed rendering limits of raw Markdown and built an Atlas-dedicated JSON static data pipeline featuring built-in multilingual mappings and block type declarations"
    remainingCost: "The writing overhead cost of manually complying with strict JSON syntax and type schema standards instead of using a standard document editor"
    relatedLayers:
      - "surface"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-004-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "technical-explanation"
      type: "concept"
      format: "markdown"
    -
      id: "remaining-cost"
      type: "insight"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-004-narrative -->

## Incident Log 004 // Why I Chose to Write Content in JSON Instead of Markdown

When planning the knowledge archive (Atlas) to run alongside the portfolio, we had to decide on the data format for our documents. As a developer, the first candidate that came to mind was, of course, Markdown (.md). In typical text editors and blogging setups, Markdown offers the most intuitive and comfortable environment for writing documents.

However, we immediately hit Markdown's limits once we drafted the detailed design of the archive. The logs we needed were not just simple, continuous paragraphs. Within a single incident, Korean (KO) and English (EN) translations had to pair symmetrically at the key level, enriched with rich metadata like dates and related layers. Furthermore, the body content demanded block-based rendering where hierarchies and types—such as narrative text, terminal-style code logs, diagrams, and insight notes—were strictly classified.

To cram all of these requirements into a single `.md` file, we would have to rely heavily on complex Frontmatter configurations or implement heavy MDX runtimes or a custom regex-based text parsing engine. This would weigh down our build pipeline and increase parsing overhead at runtime. Thus, we abandoned the familiar writing convenience of raw document editors and steered fully toward a structured JSON (.json) data architecture that guarantees static type safety and multilingual scalability.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // Implementing a Multilingual Block Schema Without a Custom Parser

We adopted three key architectural decisions to maximize the static import features of browsers and build engines without requiring extra parsing libraries.

First, we built a 1:1 symmetrical multilingual mapping schema. We defined a localized shape `{ ko: string, en: string }` directly under each metadata and text key. When the multi-language switch fires, the renderer dynamically reacts inside a single data structure, eliminating the need to coordinate and load duplicate markdown files.

Second, we declared a strict block type and format specification. We divided the body of each incident into a `blocks` array, explicitly declaring a `type` ('narrative' | 'concept' | 'diagram' | 'insight') and a `format` ('markdown' | 'text' | 'mermaid' | 'code') for each block. This specification is guarded by TypeScript definitions in `src/data/atlas/types.ts`. The renderer simply loops over the imported JSON, branching seamlessly to draw the corresponding components safely.

Third, we secured a zero-overhead static build flow. Without heavy runtime MDX compilers or custom regex splitters, Vite and TypeScript natively import JSON files as static JavaScript objects consumed directly within components. This keeps the bundle size and tsc type-checking speed exceptionally light and fast.

```mermaid
flowchart TD
  subgraph old["Original Idea: Raw Markdown Files (.md)"]
    O1["Familiar and comfortable writing setup"]
    O2["Hard to structure multilingual text & block metadata"]
    O3["Introducing MDX or Frontmatter parsers → Overhead"]
  end
  subgraph new["Current Choice: Structured JSON (.json)"]
    N1["Delivers paired ko/en translations at key level"]
    N2["Declares strict schemas for metadata & body blocks"]
    N3["Native imports by Vite/tsc as zero-overhead objects"]
  end
  old -->|Pivot| new
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // Strict Schema Compliance and Data Integrity Costs

While this structured JSON architecture delivered zero parsing overhead and absolute schema stability, it left several costs to manage moving forward.

First, there is the writing overhead cost. We can no longer use standard editors or word processors to compose content. Every sentence and paragraph must be manually typed inside a strict JSON structure, satisfying string escaping rules (such as `\n`, `"`). Since a single missing comma can break the entire build, syntax validation is required during development.

Second, there is the need for editing tools. As specifications and data expand, it becomes harder for humans to catch escaping errors or translation mismatches. For the studio to grow into a large-scale content platform, a dedicated custom CMS editor or validation utility will be required over the long term.

Third, there is the memory footprint proportional to content size. Static JSON imports are bundled directly into the JavaScript chunk at build time. If we grow to hundreds of episodes, the initial chunk size will balloon. When that volume expands, we must pay the optimization cost of split-chunking data dynamic loads.
