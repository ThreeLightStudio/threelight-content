---
id: "QZL4K7a4"
slug: "three-lights"
type: "log"
language: "en"
title: "Incident 001: Beyond Generic Portfolios: Building Personal Branding Into My Own Unique World"
summary: "Records how ThreeLight began as a personal brand and expanded into the ThreeLight Studio personal branding site and Atlas archive structure."
createdAt: "2026-05-26T01:00:00+09:00"
updatedAt: "2026-05-26T01:00:00+09:00"
status: "published"
date: "2026-05-26"
topics:
  - "incident"
  - "branding"
  - "architecture"
  - "ssg"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 1
    tags:
      - "Incident"
      - "Branding"
      - "Architecture"
      - "SSG"
    narrative: "A memoir defining our voice ('AI + Me') and laying the first foundation for my own unique world while rejecting generic template portfolios."
  record:
    atlasTime: "Studio System initial record / before the Atlas Index transition"
    actualWork: "Clarified the meaning of the ThreeLight personal brand and connected it to the ThreeLight Studio personal branding site and initial technical structure"
    remainingCost: "The documentation cost of keeping brand symbolism and technical choices from being mistaken for a fixed stack declaration"
    relatedLayers:
      - "surface"
      - "display"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-001-narrative"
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
<!-- threelight-atlas-block:incident-001-narrative -->

## Incident Log 001 // Laying the First Foundation for My Own World

ThreeLight began not as a website, a product, or a grandiose tech stack. It was closer to a personal promise and branding for how I wanted to make and record things.

Red stood for passion and the force to begin. Green stood for growth and continuity, the force that lets experiments and records keep developing. Blue stood for clarity and judgment, the force that turns choices into structure. When the three lights meet at the center, they become white light. That white light is also a personal marker, connected to the author's family name, Baek, meaning white. The intention to hold those three forces together—the force to start, the force to keep growing, and the force to bring scattered thoughts back into structure—came first.

But once a brand exists, it needs a surface where it can be shown and operated. A name and logo were not enough. I needed a place to show what I had built, store experiments, and keep future records. As the ThreeLight personal brand became active, ThreeLight Studio was created as the website that would hold it, moving beyond generic template portfolios to express my own world and philosophy.

There is a promise we wish to state beforehand. Throughout this log and all future records, the subject 'we' does not refer to a typical team of multiple human members. Instead, it represents the collaborative union of 'me'—the creator of this site—and the 'AI Agent' who shared thoughts and structured layouts by my side. We explored every decision, code, and document design together, breathing life into this world.

We wanted this portfolio to function not as a static catalog displaying a stack, but as a personal workshop. It had to be maintainable by one person, quick to revise, and open to repeated design experiments. Those conditions shaped the initial technical structure of ThreeLight Studio.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // Choosing a Static Stack Answering Studio Constraints

The initial implementation conditions for ThreeLight Studio were fairly clear.

First, the site needed to hold screens with different purposes. Portfolio pages, project records, engineering logs, and Atlas record views all have different densities and paths. React fit this condition well by enabling us to separate the screen into components and explain the boundary between state and UI.

Second, development feedback had to be fast. A personal project changes direction often through small edits. If every experiment had to wait on a heavy build flow, the pace of experimentation would slow down. That is why Vite became the build tool to support quick local checks.

Third, brand tone and UI experiments had to be easy to revise. ThreeLight Studio uses a dark surface, grid layer, luminous colors, and terminal-like panels. Tailwind CSS fit this condition, allowing us to compose styles in small units and test visual decisions directly inside components.

Fourth, the local operating flow had to stay light. For a personal site maintained by one person, repeated tasks become maintenance cost when they grow heavy. Bun was chosen to keep package installation and script execution quick and light.

Fifth, the deployed output had to be stable. This site is closer to a personal branding site than an application with complex per-user server state. So the project leaned on SSG, which keeps deployment simple and improves first access.

In short, React, Vite, Tailwind CSS, Bun, and SSG were not the permanent identity of ThreeLight Studio, but the optimal static tradeoffs mapped to answer our design constraints at the time.

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // Avoiding a Stack Declaration

This decision created the first surface of ThreeLight Studio, but it also left several costs.

First, the technical choices must not appear to be the brand identity itself. ThreeLight is not a React or Vite brand. These technologies were chosen for the current site's conditions. When other experiments or projects arrive later, another tool may be more appropriate.

Second, as the site grows, the boundaries between records need care. Gathering portfolio work, experiments, project records, and engineering logs in one place is useful, but if the categories blur, visitors will not know where to begin. That is why we designed Atlas as an archive space to preserve the reasons behind our choices.

The remaining cost of the first incident is ultimately our operating posture. ThreeLight Studio should not be a place that displays a stack. It should be a personal branding site that keeps leaving reasons behind its choices.
