---
id: "SRFiFBd3"
slug: "markdown-renderer-security-and-diagrams"
type: "log"
language: "en"
title: "Incident 015: Implemented Markdown Renderer Arbitrary HTML Blocking and Mermaid/Table Syntax Integration"
summary: "A record of rendering architecture that restricts arbitrary HTML tag rendering in Markdown inputs, intercepting diagram (Mermaid) and table syntaxes to replace them with dedicated React components."
createdAt: "2026-06-06T20:07:19+09:00"
updatedAt: "2026-06-06T20:07:19+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "markdown"
  - "mermaid"
  - "xss"
  - "parser"
  - "security"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "System Protocol"
    order: 14
    tags:
      - "Incident"
      - "Markdown"
      - "Mermaid"
      - "XSS"
      - "Parser"
      - "Security"
    narrative: "A record of balancing security and expressiveness by establishing a unified MarkdownRenderer gate and linking it with the design system to guarantee readability."
  record:
    atlasTime: "Point when security rules and Mermaid/table syntax unified component switching were integrated into Markdown rendering"
    actualWork: "Completely revamped the shared Markdown renderer, disabling raw HTML and mapping interactive diagram blocks and mobile-optimized table renderers into the Markdown AST elements"
    remainingCost: "To prevent initial JS bundle growth from the diagram rendering package, dynamic imports and rendering lazy-loader architectures should be inspected in the future."
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
    - "Markdown"
    - "Mermaid"
    - "Security"
    - "UI Optimization"
  blocks:
    -
      id: "markdown-renderer-security-and-diagrams-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-technical"
      type: "concept"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-insight"
      type: "insight"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-narrative -->

## Incident Log 015 // Markdown Component Switching and Safe Text Rendering

When writing Atlas and Changelogs, we wanted to break down the limits of expressiveness. In particular, Mermaid diagrams or Tables explaining structures had to be expressed dynamically within Markdown.

However, allowing arbitrary HTML or style tag inputs in Markdown introduced XSS risks and ruined design consistency. Moreover, a blind spot arose where plain text in Markdown body and cells within tables bypassed our strict readability guidelines (such as banning text under 14px).

The central question we asked was:
**'How can we completely block arbitrary HTML inputs while safely rendering rich dynamic elements, like diagrams and tables, as a combination of verified React components?'**

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-technical -->

## Technical Explanation // AST Parsing Switching and Custom Component Isolation

We designed a shared Markdown renderer to isolate Markdown rendering under a unified gateway:

First, we completely blocked arbitrary HTML tag parsing in Markdown. By avoiding HTML parsing plugins, we restricted the Markdown input to be interpreted strictly as strings and Markdown syntax, mapping standard tags 1:1 to typography components (headings, body text, inline codes).

Second, instead of raw HTML markup, we utilize standard code fences (mermaid) and GFM table syntax, implementing dynamic switches to React-only components (interactive diagram blocks and responsive table components) during AST parsing.

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-diagram -->

## System Diagram // Markdown Rendering Pipeline Structure

The path through which Markdown inputs reach the final UI after arbitrary HTML blocking and component mapping is as follows. It illustrates AST-level transformations.

```mermaid
sequenceDiagram
  autonumber
  participant I as Raw Markdown String
  participant G as MarkdownRenderer Gateway
  participant P as Markdown AST Parser
  participant C as Custom Component Mapper
  participant O as Final UI Components

  I->>G: 1. Input raw markdown string
  G->>G: 2. Block arbitrary HTML parsing<br/>(Exclude HTML parser plugins)
  G->>P: 3. Passes safe markdown
  P->>P: 4. Generates GFM-supported AST tree
  P->>C: 5. Traverses AST nodes<br/>& requests mapping to React components
  alt If heading or paragraph node
    C->>O: 6a. Renders typography component
  else If code block is mermaid node
    C->>O: 6b. Renders interactive diagram dual viewer
  else If table syntax node
    C->>O: 6c. Renders horizontal-scroll-friendly<br/>isolated table
  end
```

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-insight -->

## Applied Insight // 100% Accessibility Compliance and Unified Component Mapping Control

The improvement metrics realized by unifying the Markdown rendering gateway are:

- **Markdown Text Readability Compliance**: **100%** (All Markdown nodes are bound to typography components)
- **Arbitrary HTML Block Rate**: **100%** (Blocked HTML parsing plugins, restricting to standard Markdown syntaxes)

Now, authors simply write in standard Markdown, and the system automatically provides them with secure, mobile-friendly scrolling tables and diagrams adapting to light/dark themes.

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-cost -->

## Remaining Cost // Renderer Bloat and Third-Party Bundle Size

However, mapping all visual rules within the Markdown renderer leaves a remaining cost of high coupling. Specifically, the diagram rendering library has a massive bundle size, which may degrade the application's initial Largest Contentful Paint (LCP). We must inspect lazy-loading strategies with detailed skeletons in the future.
