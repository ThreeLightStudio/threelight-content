---
id: "mSdNj7aS"
slug: "markdown-renderer-design-gate"
type: "log"
language: "en"
title: "Incident 011: Redesigning the Markdown Renderer as a Design-System Gate"
summary: "Records how Atlas and Lab Markdown rendering moved from scattered parsers and raw styles into a shared MarkdownRenderer mapped to Text components, with Mermaid and GFM tables passing through the same rendering gate."
createdAt: "2026-06-03T23:30:00+09:00"
updatedAt: "2026-06-03T23:30:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "markdown"
  - "design-system"
  - "typography"
  - "mermaid"
  - "gfm"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "System Protocol"
    order: 10
    tags:
      - "Incident"
      - "Markdown"
      - "Design System"
      - "Typography"
      - "Mermaid"
      - "GFM"
    narrative: "A rendering architecture note on replacing scattered Markdown parsers and raw styles so authors can write Markdown while visual styling passes through the global Text component contract."
  record:
    atlasTime: "Point when Markdown syntax was reframed as an input contract for the design system"
    actualWork: "Unified the Markdown paths in AtlasNode and LabPreview through MarkdownRenderer, then mapped headings, paragraphs, lists, code, tables, links, and Mermaid blocks to Text components and dedicated renderers"
    remainingCost: "Markdown syntax now passes through a shared gate, but interactive tables and Lab content-element verification still need a separate architecture and visual regression checks"
    relatedLayers:
      - "surface"
      - "display"
      - "observation"
  relatedDocuments:
    - "xjQyUWtT"
    - "GBlRKsJ2"
    - "0XPAj4Bh"
    - "hDrm6tK2"
  appliedProjectLabels:
    - "MarkdownRenderer"
    - "Design System"
    - "Atlas Incident Archive"
    - "Component Lab"
    - "Mermaid"
    - "GFM Table"
  blocks:
    -
      id: "markdown-renderer-design-gate-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-technical"
      type: "concept"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-insight"
      type: "insight"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:markdown-renderer-design-gate-narrative -->

## Incident Log 011 // Stopping Markdown From Rendering Differently Everywhere

The issue looked small at first. We wanted to put Mermaid into Atlas, and replacing old ASCII flowcharts with diagram syntax seemed like a straightforward readability improvement. But the real issue was not only Mermaid.

Atlas detail pages had their own Markdown handling, while Lab previews showed content through another path. Links, code blocks, lists, tables, and headings all accepted the same Markdown input, but they were not clearly passing through the same layer. Since global text styles were already being organized around `TextHeading`, `TextBody`, `TextCode`, and `TextLabel`, Markdown could not keep inventing styles outside that system.

So the question changed from Mermaid support to where Markdown syntax should be translated into the design system. The answer was a shared renderer. Markdown enters `MarkdownRenderer`, and that layer decides the output and style token for each syntax node. Authors still write Markdown, but the app receives that Markdown back through the global component contract.

<!-- threelight-atlas-block:markdown-renderer-design-gate-technical -->

## Technical Explanation // Markdown Syntax, Text Component Styling

The core of the new structure is not trusting Markdown tags as visual styles by themselves. Output elements such as `h1`, `h2`, `p`, `code`, and `table` carry document structure and accessibility meaning. Their actual size, weight, color, and spacing are decided when `MarkdownRenderer` maps them to global Text components and supporting wrappers.

This reduces two problems at once. First, Atlas and Lab are less likely to interpret the same Markdown syntax differently. Second, browser default tag styles and page-level raw Tailwind combinations have fewer chances to override the global text policy.

`react-markdown` becomes the main path from Markdown AST to React components, and `remark-gfm` opens GitHub Flavored Markdown syntax such as tables. Internal links become React Router `Link` elements, while external links become safe `a` elements. Code blocks branch by language, separating ordinary code from Mermaid. With that branch in place, Markdown stops being a string-replacement target and becomes input for component composition.

<!-- threelight-atlas-block:markdown-renderer-design-gate-diagram -->

## System Diagram // The New Path Markdown Passes Through

Markdown in Atlas now passes through the following path. Because the same syntax passes through the same gate, new style rules can be reviewed in the renderer first.

```mermaid
flowchart TD
  A[Atlas JSON block] --> B[MarkdownRenderer]
  C[Lab preview content] --> B
  B --> D[react-markdown]
  D --> E[TextHeading / TextBody / TextCode / TextLabel]
  D --> F[Router Link / safe external anchor]
  D --> G[MermaidCodeBlock]
  D --> H[GFM table wrapper]
  G --> I[Diagram tab]
  G --> J[Code tab]
```

The important point is that Mermaid is not a separate exception. ` ```mermaid ` code fences and structured `format: 'mermaid'` blocks use the same `MermaidCodeBlock`. Authors can see the rendered diagram and inspect the source code when needed.

<!-- threelight-atlas-block:markdown-renderer-design-gate-insight -->

## Applied Insight // Do Not Ban Tags, Stop Trusting Their Defaults

There was an important choice in the middle. We could have avoided HTML heading tags entirely by preventing patterns such as `as="h1"` inside the `Text` component. That would reduce default-style override issues at the source, but it would also force another workaround every time document structure and accessibility meaning matter.

This time we chose a different route. Tags remain available for structure, but their default styles are not trusted. Global reset rules and Text component mappings decide the visual result. Since `src/components/lab` was already allowed to introduce styles in a controlled way, a middle layer connecting Markdown syntax to global components was the more natural fit.

As a result, `as` is not a token for applying arbitrary style. It is closer to a structural hint that decides which HTML element is emitted. Inside MarkdownRenderer, specific syntax is allowed to pass only through specific Text variants, and pages mostly handle placement. That boundary lets Lab and Atlas share one text policy while keeping their own screen responsibilities.

<!-- threelight-atlas-block:markdown-renderer-design-gate-cost -->

## Remaining Cost // Tables and Verification Views Are Still Next

This work cleaned up the default Markdown rendering path, but the remaining costs are clear.

First, GFM tables now render as readable HTML tables. But tables that need sorting, filtering, small-screen card conversion, or cell-level interaction are difficult to solve with simple Markdown tables alone. That area should continue into ISSUE-025's dynamic table architecture for Markdown input.

Second, every new Markdown element increases the combinations that Lab needs to verify. A content-element viewer is needed to check spacing and contrast when headings, body text, lists, links, code, Mermaid, and tables appear together on one screen.

Third, Atlas writing guidelines must keep describing what the renderer can actually do. That is why `_docs/world/README.md` was updated in this pass. If writing rules describe an older renderer, the next author may drift back to ASCII flowcharts and temporary styles. The renderer and the guide need to move together.
