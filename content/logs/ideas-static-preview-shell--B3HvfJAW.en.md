---
id: "B3HvfJAW"
slug: "ideas-static-preview-shell"
type: "log"
language: "en"
title: "Incident 018: Expanded Ideas Lab into a Static HTML Preview and Mock Analytics Workbench"
summary: "A record of separating generated landing HTML, fullscreen preview, and mock analytics inside Ideas Lab to speed up idea validation."
createdAt: "2026-06-09T14:13:44+09:00"
updatedAt: "2026-06-09T14:13:44+09:00"
status: "published"
date: "2026-06-09"
topics:
  - "incident"
  - "ideas-lab"
  - "preview"
  - "html"
  - "analytics"
  - "validation"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 15
    tags:
      - "Incident"
      - "Ideas Lab"
      - "Preview"
      - "HTML"
      - "Analytics"
      - "Validation"
    narrative: "A record of moving beyond storing ideas in a list and building an experiment workbench that quickly checks landing-page persuasiveness and conversion signals."
  record:
    atlasTime: "Point when Ideas Lab expanded from a simple list into an HTML landing validation workbench"
    actualWork: "Connected generated landing prompts, static HTML samples, fullscreen preview, and localStorage-backed mock visit/email/CVR analytics in the Ideas page, while managing multiple idea landing pages through raw HTML imports."
    remainingCost: "Raw HTML preview is useful for fast experiments, but security isolation, style collision control, real analytics events, and email storage integration still need production-grade separation."
    relatedLayers:
      - "surface"
      - "observation"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Ideas Lab"
    - "Preview"
    - "Mock Analytics"
    - "Static HTML"
  blocks:
    -
      id: "incident-018-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "ideas-static-preview-technical"
      type: "concept"
      format: "markdown"
    -
      id: "ideas-static-preview-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-018-narrative -->

## Incident Log 018 // Leaving Idea Validation Open Beyond the React Screen

Ideas Lab originally organized ideas as a list. But a list alone cannot tell whether an idea is persuasive to real visitors. A product name, problem, solution, and target user may read well, yet it is a different question whether a landing page feels concrete enough for someone to leave an email.

In this release, Ideas Lab expanded into a small validation workbench. Idea-specific HTML landing pages are stored as raw imports, while the React screen renders them through preview and fullscreen modes. Form submissions are captured as localStorage-backed mock analytics. Visits, emails, and CVR provide an early signal of page persuasiveness without requiring a real database.

The central question was:
**'Before building the full product, can we quickly read landing-page-level signals and decide the next action for an idea?'**

<!-- threelight-atlas-block:ideas-static-preview-technical -->

## Technical Explanation // Separating HTML Content from the React Validation Shell

The core structure is the separation between HTML content and validation shell.

Idea-specific landing pages live as static HTML in `src/pages/ideas/*.html`, and `Ideas.tsx` reads them through `?raw` imports. React does not componentize the content directly. Instead, it owns the preview shell, fullscreen route, form-event interception, and localStorage metric updates.

This allows landing screens to be swapped quickly while the React shell focuses on validation operations such as the idea list, status, preview, and waitlist metrics.

<!-- threelight-atlas-block:ideas-static-preview-cost -->

## Remaining Cost // Distance Between Fast Validation and Safe Rendering

Raw HTML preview is fast, but it creates isolation costs over time. If externally generated HTML is rendered directly, script blocking, style scoping, form target restrictions, and analytics-event validation become necessary.

The current structure should remain an internal experiment path. Once public user input enters the flow, it should move toward iframe sandboxing or a constrained Markdown/JSON-schema renderer. The value of this decision is the fast validation path; the remaining cost is bringing that path inside production security boundaries.
