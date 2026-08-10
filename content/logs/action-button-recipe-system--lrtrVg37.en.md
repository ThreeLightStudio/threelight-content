---
id: "lrtrVg37"
slug: "action-button-recipe-system"
type: "log"
language: "en"
title: "Incident 016: Consolidated Button Styling into the ActionButton Recipe System"
summary: "A record of consolidating scattered button styling into an ActionButton component and recipe registry so text accessibility and state-specific visual language can be governed in one place."
createdAt: "2026-06-09T14:13:44+09:00"
updatedAt: "2026-06-09T14:13:44+09:00"
status: "published"
date: "2026-06-09"
topics:
  - "incident"
  - "design-system"
  - "react"
  - "button"
  - "accessibility"
  - "recipe"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "System Protocol"
    order: 17
    tags:
      - "Incident"
      - "Design System"
      - "React"
      - "Button"
      - "Accessibility"
      - "Recipe"
    narrative: "A record of turning repeated CTA styling into a semantic component API and setting an early boundary for future design-system portal separation."
  record:
    atlasTime: "Point when buttons moved from per-screen Tailwind combinations into a design-system recipe layer"
    actualWork: "Introduced the ActionButton component, actionButtonRecipes, and actionButtons design tokens, then refactored button usage across Header, Atlas, Ideas, and project detail surfaces into a shared API."
    remainingCost: "The current recipe layer handles links, buttons, sizes, and tones well, but richer interaction states such as icon placement, loading, and destructive confirmations still need more explicit patterns."
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Design System"
    - "ActionButton"
    - "Accessibility"
    - "React Architecture"
  blocks:
    -
      id: "incident-016-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "action-button-recipe-technical"
      type: "concept"
      format: "markdown"
    -
      id: "action-button-recipe-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-016-narrative -->

## Incident Log 016 // Moving Buttons from Screen Decoration into System Rules

Before this release, primary action buttons were scattered across screens as hand-assembled `className` strings. Header links, Ideas actions, Atlas navigation buttons, and project-detail CTAs expressed similar actions while carrying different spacing, font, color-contrast, and hover rules.

The issue was not just duplication. As text accessibility rules became stricter, button labels needed to pass through the `TextAction` family, and state colors had to move with design-system tokens. Editing buttons screen by screen made visual language drift easy and made later Component Lab verification harder.

The central question was:
**'Can button tone and text accessibility rules become a reusable product action unit instead of something each screen has to remember?'**

<!-- threelight-atlas-block:action-button-recipe-technical -->

## Technical Explanation // Three-Layer Split Between Tokens, Recipes, and Component API

The structure was split into three layers.

1. `src/design-system/actionButtons.ts` stores concrete Tailwind class tokens.
2. `src/components/common/actionButtonRecipes.ts` declares tone, size, and text-variant combinations.
3. `src/components/common/ActionButton.tsx` exposes one external API for `href`, `to`, and native button usage while rendering labels through `TextAction`.

With this separation, screen components no longer memorize hover colors or disabled opacity. They choose semantic options such as `tone="primary"`, `tone="success"`, and `size="md"`.

<!-- threelight-atlas-block:action-button-recipe-cost -->

## Remaining Cost // The Boundary Where Button API Starts Growing

ActionButton now stabilizes simple actions, but pushing every future button problem into one component would quickly bloat the API.

Icon buttons, split actions, async loading, and confirm-required destructive actions are candidates for separate compound patterns or headless hooks. The value of this work is not making every button identical, but fixing the minimum shared action rules the product must reuse.
