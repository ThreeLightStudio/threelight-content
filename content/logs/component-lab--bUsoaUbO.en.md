---
id: "bUsoaUbO"
slug: "component-lab"
type: "log"
language: "en"
title: "Incident 002: Instead of Heavy Tools: Building My Own Built-In Component Storybook Without Compatibility Issues"
summary: "Covers the design and implementation of a built-in component storybook (Component Lab) engineered to isolate and test design system components in their pure framework-agnostic Vanilla state."
createdAt: "2026-05-28T02:00:00+09:00"
updatedAt: "2026-05-28T02:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "sandbox"
  - "aesthetics"
  - "scaling-engine"
  - "headless"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "Narrative Note"
    order: 2
    tags:
      - "Incident"
      - "Sandbox"
      - "Aesthetics"
      - "Scaling Engine"
      - "Headless"
    narrative: "Rejecting the maintenance burden of external Storybook packages to design a custom state workbench and dynamic CSS scale engine."
  record:
    atlasTime: "Studio System initial record / Component Lab activation stage"
    actualWork: "Designed a headless workbench supporting local rendering validation without external dependencies, implementing a viewport scaling engine using CSS transform scaling"
    remainingCost: "The duplicate maintenance burden of custom component specifications alongside production code, and style isolation limits due to rendering inside the same DOM"
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Component Lab Sandbox"
  blocks:
    -
      id: "incident-002-narrative"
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
<!-- threelight-atlas-block:incident-002-narrative -->

## Incident Log 002 // Why We Chose a Built-in Storybook Instead of Heavy External Tools

We ran into severe overhead when designing shared components like GNB headers and language switchers that are anchored at the top and govern the site's overall flow. Because these components were deeply bound up with the state and layout of multiple other pages, it was extremely difficult to fine-tune styles or test micro-interactions at responsive breakpoints under isolated conditions.

Adopting heavy component-viewer libraries like Storybook—widely used in the industry—was one option. However, in the constrained resource environment of a personal portfolio site, installing heavy external dependencies and coordinating complex build pipelines would only increase maintenance costs. We chose to implement our own lightweight, built-in workbench that is free of compatibility issues and integrates in real time with global system variables (grid overlay, glow modes).

This record is the behind-the-scenes story of building a lightweight Component Lab, designed to operate fully independently inside the studio body instead of relying on heavy off-the-shelf tools.

You can inspect the live workbench and play with the component properties directly inside the studio console's [Component Lab(threelight-studio.com/lab)](https://threelight-studio.com/lab).

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // Implementing Headless State Management and CSS Scale Compression Engine

The core implementation of the Component Lab focused on handling the boundary between 'uncontrolled pure specifications' and 'controlled system states.'

First, we constructed a headless state coordinator (`useComponentWorkbenchState`). We managed states such as sidebar visibility, the active component, viewport width, prop variants, and the active code tab declaratively within a single boundary. This allowed the viewport focusing only on component rendering and the control panel to split their responsibilities cleanly.

Second, we tuned pure markup specs and real-time transformation. The lab holds Vanilla HTML strings containing translation keys (`[[t.gnbLab]]`) and property replacements (such as `__GLOW_CLASS__`). When a user tweaks values on the control panel, regex patterns and mapping logic replace class names and fill in translations, producing final markup codes. This preserved the pure UI specifications that run without React, while offering instant feedback within the sandbox.

Third, we implemented dynamic scaling (CSS Scale Engine). Testing desktop viewports like 1280px or 1024px on a mobile device or a small laptop inevitably spills the content out of the container bounds. To solve this, we designed a scaling engine. It compares the actual width of the operational desk (`containerWidth`) with the selected target viewport width (`targetWidth`), applying `transform: scale(scaleFactor)` and `transformOrigin: "top center"` to the render deck, compressing the model visually while preserving layout integrity.

Fourth, we enabled real-time syncing of global settings. The render deck in the lab couples with the studio body's global state (`SiteSettingsProvider`). When background grid overlays or brand glow emissions change, they reflect immediately inside the component's sandbox. Though the components are isolated, they exchange energy in real time with the runtime environment of the studio body.

```mermaid
flowchart TD
  SSP["SiteSettingsProvider<br/>Global Env (Glow, Grid, Lang)"]
  UCW["useComponentWorkbenchState<br/>Headless Control Deck"]
  RP["Regex Parser"]
  SE["Scale Engine"]
  GS["Global State"]
  PH["parsedHTML (Pure HTML)"]
  LP["LabPreview Component Deck<br/>Applies transform: scale()"]
  SSP -->|Real-time Sync| UCW
  UCW -->|1. Inject Specs| RP
  UCW -->|2. Compute Scale| SE
  UCW -->|3. Align Env| GS
  RP -->|Class/T9n Replace| PH
  SE -->|scaleFactor Output| LP
  GS -->|Grid/Glow Link| LP
  PH --> LP
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // Dual Maintenance of Vanilla Markup Specs and DOM Isolation Limits

While the laboratory provided an excellent test bench ensuring isolation and rich interactions, it left several costs to manage moving forward.

First, there is the cost of duplicate markup specifications. Every time a new component is designed and added, we must write and align the React implementation code for production and the Vanilla HTML snippet for the lab catalog. There is a constant risk of specification drift, where one side is modified and the other is missed.

Second, there is the level of environment isolation. Currently, the Component Lab hosts the render deck on the same DOM tree instead of using a separate iframe. This keeps interaction swift and rendering straightforward, but it does not fully prevent global CSS or theme styles from leaking or script executions from interfering. As the site expands, extra sandbox containment techniques might be required to secure the sandbox.

Third, there is the cost of manual variant indexing. The component properties array and class option mapping are written manually. As the component catalog grows, this metadata will expand, increasing the JS bundle size. In the future, we will face the optimization cost of dynamically importing component definitions to load them only when required.
