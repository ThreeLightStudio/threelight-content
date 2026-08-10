---
id: "gl8SBnk4"
slug: "text-accessibility-ast-linter"
type: "log"
language: "en"
title: "Incident 013: Built an AST Linter to Statically Verify Design System Typography Readability"
summary: "A record of building a static linter pipeline using Abstract Syntax Tree (AST) analysis to 100% enforce text accessibility guidelines (restricting fonts under 14px and low-contrast styling) at build time."
createdAt: "2026-06-06T20:07:00+09:00"
updatedAt: "2026-06-06T20:07:00+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "ast"
  - "typescript"
  - "linter"
  - "accessibility"
  - "build-pipe"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "System Protocol"
    order: 12
    tags:
      - "Incident"
      - "AST"
      - "TypeScript"
      - "Linter"
      - "Accessibility"
      - "Build Pipe"
    narrative: "An linting architecture task that automates readability validation using an AST parser instead of manual reviews to reduce deployment failure rates."
  record:
    atlasTime: "Point when text guide verification shifted from manual code reviews to an AST static linter pipeline"
    actualWork: "Implemented a text readability validator using AST analysis to detect raw text nodes and restricted font classes on the JSX AST, guarding the build"
    remainingCost: "The static analyzer rules rely somewhat manually on a check-exemption file list (whitelist), introducing a maintenance overhead for false-positive prevention when embedding external UI libraries."
    relatedLayers:
      - "surface"
      - "observation"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
    - "Accessibility"
    - "Linter"
    - "AST"
    - "Quality Assurance"
  blocks:
    -
      id: "text-accessibility-ast-linter-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-technical"
      type: "concept"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-insight"
      type: "insight"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:text-accessibility-ast-linter-narrative -->

## Incident Log 013 // Enforcing Design System Text Accessibility via Static Analysis

To uphold the philosophy that all information should be delivered clearly to everyone, we set strict text accessibility rules, maintaining a minimum font size of 14px and restricting low-contrast font combinations.

However, no matter how strongly we declared these rules, both humans and AI agents occasionally slipped during development, accidentally inserting classes like `text-xs` or arbitrary `text-[10px]` into classNames. Manually verifying this in code reviews was error-prone, and relying on runtime warnings in the browser would introduce performance overhead and fail to block violations before deployment.

The core question we tried to solve was:
**'How can we completely automate the validation of design-system text accessibility guidelines at the source-code level, without runtime performance degradation and without relying on human memory?'**

<!-- threelight-atlas-block:text-accessibility-ast-linter-technical -->

## Technical Explanation // JSX Validation via Abstract Syntax Trees (AST)

Instead of simply scanning text files with regular expressions, we built an AST (Abstract Syntax Tree) analyzer that fully understands the grammatical structure of the source code.

It parses the syntax tree of TSX/JSX files, tracking raw text nodes (`JSXText`) defined outside the dedicated typography components (`TextDisplay`, `TextHeading`, `TextBody`, etc.). It also detects whether styling tokens violating guidelines, such as `text-xs` or `text-muted-ghost`, are present within Tailwind class properties, throwing build-blocking errors.

<!-- threelight-atlas-block:text-accessibility-ast-linter-diagram -->

## System Diagram // Static Linting Pipeline Flow

The flow of the static inspection pipeline is as follows. When a developer commits code or runs validation, the AST parser detects guide-violating codes at the source.

```mermaid
sequenceDiagram
  autonumber
  participant D as Developer / Agent
  participant G as Text Readability Guard
  participant P as typescript-estree Parser
  participant R as AST Rule Checker

  D->>G: 1. Triggers inspection (bun run check)
  G->>P: 2. Passes TSX/JSX source code
  P->>P: 3. Parsing & generates<br/>AST node tree
  G->>R: 4. Traverses AST nodes<br/>& checks rules
  alt If node is raw JSX text<br/>outside typography components
    R-->>G: 5a. Reports raw text node error
  else If className contains blocked tokens<br/>(e.g. text-xs)
    R-->>G: 5b. Reports readability accessibility violation
  else If all rules are satisfied
    R-->>G: 5c. Reports verification passed
  end
  G-->>D: 6. Feeds back final lint results &<br/>blocks build (on error)
```

<!-- threelight-atlas-block:text-accessibility-ast-linter-insight -->

## Applied Insight // Guaranteeing Readability with 0ms Runtime Overhead

The metrics change after introducing static analysis was immediate:

- **Runtime Inspection Overhead**: **0ms** (No impact on browser load or test performance)
- **Accessibility Leaks**: **0 incidents** (Blocks any unchecked violation from reaching production)

Beyond simple enforcement, this static analyzer serves as an excellent feedback loop for the agent to learn and correct accessibility requirements during code generation.

<!-- threelight-atlas-block:text-accessibility-ast-linter-cost -->

## Remaining Cost // Static Parsing Limits and Whitelist Maintenance

However, limitations of static analysis introduce a remaining cost. For example, rendering dynamic text nodes from third-party libraries or within SVG `<text>` elements is difficult to parse statically. This makes maintaining the check-exemption whitelist inevitable, and excessive strictness might degrade development productivity, requiring continuous calibration between flexibility and validation rigor.
