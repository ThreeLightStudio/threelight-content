---
id: "zhv1n2hb"
slug: "threelight-studio"
type: "project"
language: "en"
title: "ThreeLight Studio — Self-Operated Engineering Studio"
summary: "A self-operated engineering studio integrating portfolio case studies, engineering logs, component labs, Atlas records, and public experiment archives. It connects active products with archive proof through a continuous design-to-deploy loop."
createdAt: "2026-06-06T00:00:00+09:00"
updatedAt: "2026-06-18T00:00:00+09:00"
status: "active"
topics:
  - "react"
  - "typescript"
  - "vite"
  - "tailwind-css-v4"
  - "bun"
  - "cloudflare-pages"
---
A self-operated engineering studio integrating portfolio case studies, engineering logs, component labs, Atlas records, and public experiment archives. It connects active products with archive proof through a continuous design-to-deploy loop.

**Category:** Personal Project

**Period:** 2026.05 — PRESENT · LIVE

**Reference Version:** REF_VER: v1.13.0 (LATEST_STABLE)


## Overview

**Intro:** ThreeLight began not as a website, but as a personal working attitude. Three colored lights converging into white is the central brand symbol.

### RED

**Description:** The force to begin

### GREEN

**Description:** The force to keep growing

### BLUE

**Description:** The force to build structure

### WHITE (白 · Baek)

**Description:** When the three lights meet, they become white light — and a personal mark connecting to the operator's family name, Baek.

## Why This Project

**Date:** 2026.05

### [PROBLEM]

**Text:** Typical portfolio templates stop at listing a tech stack. There was no structure to show why choices were made, what design decisions were involved, or how experiments connect.

### [WHY_THIS_DESIGN]

**Text:** We chose to treat the portfolio as a personal workshop rather than a display catalog. It had to be maintainable solo, quick to revise, and always open to new experiments. Those conditions drove every early technical decision.

### ● Solo-operated structure

**Text:** In a solo project, build, deploy, and content updates all need to flow without friction. Vite and Bun minimize local feedback loop overhead instead of heavy build pipelines.

### ● Separating records from experiments

**Text:** Portfolio, engineering logs, a component lab, and the Atlas incident archive each serve a different purpose. React components keep each area cleanly responsible for its own domain.

### Screen density and evidence type split by what the visitor came to see

```mermaid
flowchart TB
  subgraph intent["Visitor questions"]
    Q1["Can they ship?"]
    Q2["Why this design?"]
    Q3["What are they experimenting on?"]
    Q4["What changed recently?"]
  end
  subgraph projects["/projects — proof layer"]
    P1["portfolio.json<br/>timeline + HUD + CV"]
    P2["details/*.json<br/>decisions + implementation + diagrams"]
    P3["Milestone deep-link<br/>zoom into one decision"]
  end
  subgraph atlas["/atlas — decision archaeology"]
    A1["Incident cards"]
    A2["Context preserved at decision time"]
    A3["Markdown + Mermaid blocks"]
  end
  subgraph lab["/lab — live sandbox"]
    L1["Vanilla state previews"]
    L2["Typography token specs"]
    L3["Algorithm experiment demos"]
  end
  subgraph changelog["Changelog — release narrative"]
    C1["Per-version change summary"]
    C2["Production reference point"]
  end
  Q1 --> P1
  Q1 --> P2
  Q2 --> A1
  Q2 --> A2
  Q3 --> L1
  Q3 --> L3
  Q4 --> C1
  P2 --> P3
```

We did not cram everything into one page. Evidence paths are pre-mapped to the questions reviewers and interviewers actually ask.


## Technical Decisions

### Static Stack Designed for Solo Operation

#### STATUS: PRODUCTION_STABLE

**Tags:** React-Component-Isolation, Vite-Fast-HMR, Tailwind-Design-Tokens, SSG-Cloudflare-CDN, GA4-Monitoring

### React

**Text:** Handling screens with very different densities — portfolio, logs, Lab, Atlas — inside one site required splitting the UI into small, clearly-bounded units. React's component model was the right fit.

### Vite + Bun

**Text:** Solo projects change direction often. Fast feedback matters even for small tweaks. Vite's HMR and Bun's lightweight package runner minimize the local iteration cycle.

### Tailwind CSS v4

**Text:** The visual language — dark surfaces, grid overlays, luminous colors, terminal panels — required rapid experimentation. Tailwind's utility classes let design tokens be composed and tested at speed.

### SSG + Cloudflare Pages

**Text:** This is a personal branding site, not a server-stateful application. SSG keeps deployment simple, and Cloudflare Pages' edge CDN ensures fast first-load performance.

### Google Analytics 4

**Text:** Integrated Google Analytics 4 (gtag.js) to quantitatively observe visitor flow and behavioral patterns. Measuring traffic acquisition and custom events guides our intellectual content strategy.

### Promotion flow from Component Lab to public ThreeLight UI packages

```mermaid
flowchart TB
  subgraph sandbox["1. Isolated Experimentation (Component Lab)"]
    CL["Component Lab<br/>Vanilla UI/CSS experiments"]
    AL["Algorithm Lab<br/>APCA contrast/color/math validation"]
  end
  subgraph studio["2. Applied Inside Studio"]
    TOKENS["Readable design tokens"]
    COMPONENTS["React screen components"]
    GUARD["readable-text guard"]
  end
  subgraph package["3. Public Packaging — ThreeLight UI"]
    UI["@threelight/ui<br/>CSS contract + role tokens"]
    REACT["@threelight/ui-react<br/>React adapters"]
    UIGUARD["@threelight/ui-guard<br/>readability checks"]
  end
  subgraph archive["4. Decision Archive"]
    ATLAS["Atlas Incident Archive<br/>context preserved at decision time"]
  end
  CL -->|experiment/readability verified| TOKENS
  TOKENS --> COMPONENTS
  TOKENS --> UI
  COMPONENTS --> REACT
  GUARD --> UIGUARD
  AL -->|computation model verified| COMPONENTS
  UI --> ATLAS
  REACT --> ATLAS
  UIGUARD --> ATLAS
```

Readability rules and component contracts validated in isolated Vanilla UI/CSS experiments were extracted into the ThreeLight UI npm package family.


## Key Features

### Interactive 3D Brand Logo

**Description:** SVG logo with holographic tilt and real-time RGB glow responding to mouse position. On hover, six arms explode radially and an orbit animation activates. Built with CSS perspective and SVG transform compositing.

### Atlas Incident Archive

**Description:** A structured archive that stores design decisions and their rationale as discrete incidents. Keeps the context behind each technical choice to prevent stack selections from being mistaken for permanent identity.

### Component Lab → ThreeLight UI

**Description:** Started as an in-house sandbox for validating design-system components in framework-agnostic Vanilla state, then expanded into the public ThreeLight UI npm library project with readability tokens, React adapters, and guards.

### Korean / English i18n

**Description:** All site text is managed from a single translations.ts and switches at runtime with no reload. Browser language is auto-detected, and changes apply instantly without URL changes or refreshes.

### Universal High-Contrast Table

**Description:** A highly reusable generic component rendering detailed tabular data in slick terminal borders. Employs horizontal overflow containers to prevent visual layout breaking and preserve information density across all screen scales.

### APCA Contrast & Scroll-Isolation

**Description:** Features pre-calculated APCA color tokens for comfortable reading against void black backdrops, coupled with scroll-isolation markup patches preventing mobile layout shifts and off-screen HUD offsets.

## System Architecture

### Practical Sandbox & Typography Strategies

ThreeLight Studio uses **Component Lab**, **Algorithm Lab**, and **Accessibility Enforcer** as a validation loop from isolated experiments to production usage and public packaging.

1. **Component Lab → ThreeLight UI: From isolated UI experiments to public npm packages**
   * **Purpose:** Validates CSS layout, animation, pointer interaction, and readability tokens without framework or global-state noise.
   * **Strategy:** Component contracts and readability rules proven in Component Lab are applied inside Studio first, then extracted into the reusable `@threelight/ui`, `@threelight/ui-react`, and `@threelight/ui-guard` packages.

2. **Algorithm Lab: Visualizing Computational Logic**
   * **Purpose:** Validates formulas that are hard to debug before seeing them, including APCA contrast calculations and SVG geometry coordinates.
   * **Strategy:** Watches value changes in an offline sandbox, then promotes only proven computation models into production UI.

3. **Accessibility Enforcer: Strict Typography Validation**
   * **Purpose:** Defines text constraints around WCAG and APCA expectations so information remains readable.
   * **Strategy:** Bans `text-xs` and font sizes below 14px, restricts low-contrast/low-weight text combinations, and runs `readable-text guard` at build time to ensure raw text passes through approved typography components.

### Cloudflare Pages

**Description:** SSG static deploy + global edge CDN

### Vite + Bun

**Description:** Fast HMR and lightweight package runner

### Tailwind CSS v4

**Description:** Utility-first brand design tokens

**Project context:** PERSONAL_PROJECT · v1.13.0 · LIVE
