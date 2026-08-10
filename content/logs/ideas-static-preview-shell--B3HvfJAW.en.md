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
series: threelight-studio-evolution
---
## Incident Log 018 // Leaving Idea Validation Open Beyond the React Screen

Ideas Lab originally organized ideas as a list. But a list alone cannot tell whether an idea is persuasive to real visitors. A product name, problem, solution, and target user may read well, yet it is a different question whether a landing page feels concrete enough for someone to leave an email.

In this release, Ideas Lab expanded into a small validation workbench. Idea-specific HTML landing pages are stored as raw imports, while the React screen renders them through preview and fullscreen modes. Form submissions are captured as localStorage-backed mock analytics. Visits, emails, and CVR provide an early signal of page persuasiveness without requiring a real database.

The central question was:
**'Before building the full product, can we quickly read landing-page-level signals and decide the next action for an idea?'**

## Technical Explanation // Separating HTML Content from the React Validation Shell

The core structure is the separation between HTML content and validation shell.

Idea-specific landing pages live as static HTML in `src/pages/ideas/*.html`, and `Ideas.tsx` reads them through `?raw` imports. React does not componentize the content directly. Instead, it owns the preview shell, fullscreen route, form-event interception, and localStorage metric updates.

This allows landing screens to be swapped quickly while the React shell focuses on validation operations such as the idea list, status, preview, and waitlist metrics.

## Remaining Cost // Distance Between Fast Validation and Safe Rendering

Raw HTML preview is fast, but it creates isolation costs over time. If externally generated HTML is rendered directly, script blocking, style scoping, form target restrictions, and analytics-event validation become necessary.

The current structure should remain an internal experiment path. Once public user input enters the flow, it should move toward iframe sandboxing or a constrained Markdown/JSON-schema renderer. The value of this decision is the fast validation path; the remaining cost is bringing that path inside production security boundaries.
