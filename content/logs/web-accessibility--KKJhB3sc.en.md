---
id: "KKJhB3sc"
slug: "web-accessibility"
type: "log"
language: "en"
title: "Incident 003: Securing Readability for Every Visitor: Applying WCAG International Web Text Standards"
summary: "Covers the typography optimization process of researching WCAG 2.2 and APCA standards, implementing rem-based responsive reflows, and tuning color contrasts to secure readability without losing the Notion-style minimalist UI aesthetic."
createdAt: "2026-05-28T03:00:00+09:00"
updatedAt: "2026-05-28T03:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "accessibility"
  - "typography"
  - "reflow"
  - "tailwind"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 3
    tags:
      - "Incident"
      - "Accessibility"
      - "Typography"
      - "Reflow"
      - "Tailwind"
    narrative: "The story behind resolving readability barriers introduced by simple style duplication and designing a precise typography scale resilient at 200% zoom."
  record:
    atlasTime: "Studio System initial record / Readability optimization stage"
    actualWork: "Realigned Tailwind CSS font scales and color contrasts based on accessibility research, applying rem-based elastic layout reflows"
    remainingCost: "The ongoing coordination cost between aesthetic design and high contrast (Contrast AA), alongside the transitional dual-validation cost between WCAG 2.2 boundaries and future APCA standards"
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Accessibility Research Initiative"
  blocks:
    -
      id: "incident-003-narrative"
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
<!-- threelight-atlas-block:incident-003-narrative -->

## Incident Log 003 // Why We Apply International Standards Instead of Just Copying Notion Style

Initially, we planned to adopt Notion's minimalist UI style exactly as-is to minimize the resources spent on development and text styling. Notion's signature wide margins and muted gray text offered a clean, calm impression with minimal effort, making it seem like a suitable choice for saving design costs early on.

However, we ran into clear limitations when inspecting the actual rendered screens. On mobile devices outdoors in bright sunlight or for low-vision readers, the muted gray text severely degraded readability. A style adopted purely to conserve resources had become a barrier that blocked certain visitors from accessing information.

We believed this portfolio site had to preserve its aesthetic qualities while equally guaranteeing readability to every single visitor. Consequently, we discarded the simple copy-paste approach and made an architectural decision to optimize web text accessibility based on WCAG 2.2 and the next-generation APCA perceptual contrast models.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // Implementing Relative-Unit Reflow and Quantitative Contrast Defenses

We established three core technical defensive boundaries to secure universal readability.

First, we ensured rem-based typography and browser scaling. We fully adopted the relative unit `rem` instead of absolute `px`. This respects browser-level font size configurations and provides an elastic foundation where the layout reflows fluidly without information loss or screen cropping even when zoomed up to 200%. The line-height of the body text was assigned a ratio of `1.5 to 1.6` rather than simple pixels, maintaining comfortable visual margins during text expansion.

Second, we controlled quantitative contrast ratios. The muted gray utilities of the traditional Notion style stood at a contrast ratio of barely `2.5:1`, which was sub-standard. To satisfy the WCAG 2.2 AA success criteria (at least `4.5:1` for body text, and `3:1` for large text), we restructured our Tailwind CSS theme colors, precisely computing luminance contrast for custom classes like `text-on-surface-variant` to stay at or above `#737373`.

Third, the offline pre-application of next-generation APCA (Advanced Perceptual Contrast Algorithm) concepts. Instead of writing dynamic JavaScript code to calculate complex APCA formulas in real time, we pre-calculated the optimal contrast metrics based on font size and weight during the design stage and embedded them into our custom theme tokens. For small and thin text (xs, sm), we enforced darker, high-contrast grays or enhanced weights, while allowing lighter gray tones on large and bold headers. This static mapping secures universal readability without any runtime calculation overhead.

```mermaid
flowchart TD
  A["APCA Perceptual Contrast Dynamic Mapping"]
  A --> B["Small & Thin Text<br/>12px ~ 14px / Regular<br/>Higher perceptual contrast req."]
  A --> C["Large & Bold Text<br/>24px + / Bold<br/>Lower perceptual contrast req."]
  B --> D["Force High Contrast Correction<br/>Min Contrast: #737373 (4.5:1)"]
  C --> E["Allow Lighter Gray (Muted)<br/>Min Contrast: #9B9B9B (3:1)"]
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // Design Constraints and Validation Costs from Readability Standards Compliance

While this research and its implementation secured the bottom-line boundary of readability, it left several costs to overcome moving forward.

First, there is the reduction in design freedom. The artistic intent to preserve the extreme minimalism of low-contrast tones fundamentally clashes with accessibility guidelines forcing high contrast. Although we resolved this by matching font sizes and weights offline based on the APCA perceptual model, we face the ongoing burden of validating accessibility every time we extend design elements.

Second, there is the consistency of focus indicators. For keyboard accessibility, we stripped browser default focus lines (`focus:outline-none`) and set custom rings (`focus-visible:ring-2`). However, as we traverse third-party libraries, canvas, or SVG vector nodes within the studio, testing costs for verifying keyboard focus paths continue to climb.

Third, there is the wait for the final APCA standard. APCA remains a future draft standard listed under WCAG 3.0. Automated test engines like Lighthouse or Axe DevTools still evaluate Pass/Fail against the mathematical 4.5:1 contrast ratios of WCAG 2.x. Consequently, we bear the transitional cost of double-checking both the hard boundaries of WCAG 2.2 AA and the dynamic perceptual contrast patterns of APCA.
