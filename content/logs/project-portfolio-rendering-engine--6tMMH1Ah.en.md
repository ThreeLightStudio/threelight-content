---
id: "6tMMH1Ah"
slug: "project-portfolio-rendering-engine"
type: "log"
language: "en"
title: "Incident 012: Eliminating Duplicate Markup in Project Detail Pages and Unifying with a Data-Driven Rendering Engine"
summary: "A record of refactoring that dramatically lowered maintenance costs of the portfolio by migrating bloated, duplicated markup on individual project detail pages into a shared JSON structure and template engine."
createdAt: "2026-06-06T20:06:42+09:00"
updatedAt: "2026-06-06T20:06:42+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "portfolio"
  - "react"
  - "refactoring"
  - "json-schema"
  - "clean-code"
series: threelight-studio-evolution
---
## Incident Log 012 // Wiping Out 900 Lines of Hardcoded Markup per Project Page

When first building the studio portfolio pages, we wanted to maximize the personality and unique details of each project. That is why the main pages for [Miridih](https://threelight-studio.com/projects/miridih), [Rendium](https://threelight-studio.com/projects/rendium), and [ThreeLight Studio](https://threelight-studio.com/projects/threelight-studio) were implemented as separate components with different milestone flows and HUD layouts.

However, every time project content was updated or translated copy needed to be added, we had to navigate through over 900 lines of hardcoded React markup. Changing a style in one place meant manually finding and editing the same milestone articles, metric cards, and timeline code in three separate files. In the end, codes that appeared independent on the surface were repeating nearly identical layout patterns, leading to bundle size pressure and maintenance lag.

The central question we asked was:
**'Can we completely eliminate duplicate markup and unify under a data-driven rendering engine without sacrificing the visual personality and brand-specific tone of each project?'**

## Technical Explanation // Declarative Schema Design and Shared Component Registry

We decided to completely remove UI rendering code from individual project components. Instead, we redefined all project details as declarative JSON objects supporting multilingual (ko/en) content in a shared project data registry.

We designed layout renderers and optional parts modules to act as a shared template engine. This built a pipeline that conditionally renders the header area, achievement cards, milestone body, timeline, and HUD based on the structure of the data. This secured a middle layer to control portfolio consistency and typography rules all at once.

## System Diagram // Data-Driven Portfolio Rendering Architecture

The newly designed data-driven portfolio rendering structure is as follows. Each detailed component receives consistent context data injected by the context provider to perform isolated rendering.

```mermaid
sequenceDiagram
  autonumber
  participant R as Portfolio Data Registry
  participant P as ProjectDetailPage Router
  participant C as Portfolio Context Provider
  participant T as Shared Layout Templates
  participant S as Sub-Section Renderers

  R->>P: 1. Passes details data<br/>(JSON)
  P->>C: 2. Injects detail params
  C->>T: 3. Provides global Context state
  T->>S: 4. Dynamic binding &<br/>branch calls of UI sections
  Note over S: Dynamic rendering of header, milestones,<br/>stat cards, and diagrams
```

## Applied Insight // 90% Line Reduction and Securing Maintenance Scalability

The greatest result of this refactoring was the dramatic harmony of performance optimization and code readability. We achieved over 90% reduction on average in markup line count (shrunk from ~900 lines to ~70 lines), alongside a reduction of duplicate UI logic and massive gains in component reusability.

Since text styles and spacing rules are also governed by a single shared renderer, it became much easier to globally enforce readability guidelines (such as banning text under 14px). We achieved a state where adding data allows generating a new project detail page in just 5 minutes.

## Remaining Cost // Compromise Between Template Generalization and Individual Direction

However, the remaining cost is clear. Because all projects pass through a single shared rendering engine, the barrier to embedding highly creative interactive graphics or irregular layouts unique to a specific project has raised.

Every time a unique section direction is added, we must expand the shared data schema type and add shared branching logic. We must continuously balance the compromise between template generalization and customization.
