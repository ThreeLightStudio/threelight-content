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
series: threelight-studio-evolution
---
## Incident Log 016 // Moving Buttons from Screen Decoration into System Rules

Before this release, primary action buttons were scattered across screens as hand-assembled `className` strings. Header links, Ideas actions, Atlas navigation buttons, and project-detail CTAs expressed similar actions while carrying different spacing, font, color-contrast, and hover rules.

The issue was not just duplication. As text accessibility rules became stricter, button labels needed to pass through the `TextAction` family, and state colors had to move with design-system tokens. Editing buttons screen by screen made visual language drift easy and made later Component Lab verification harder.

The central question was:
**'Can button tone and text accessibility rules become a reusable product action unit instead of something each screen has to remember?'**

## Technical Explanation // Three-Layer Split Between Tokens, Recipes, and Component API

The structure was split into three layers.

1. `src/design-system/actionButtons.ts` stores concrete Tailwind class tokens.
2. `src/components/common/actionButtonRecipes.ts` declares tone, size, and text-variant combinations.
3. `src/components/common/ActionButton.tsx` exposes one external API for `href`, `to`, and native button usage while rendering labels through `TextAction`.

With this separation, screen components no longer memorize hover colors or disabled opacity. They choose semantic options such as `tone="primary"`, `tone="success"`, and `size="md"`.

## Remaining Cost // The Boundary Where Button API Starts Growing

ActionButton now stabilizes simple actions, but pushing every future button problem into one component would quickly bloat the API.

Icon buttons, split actions, async loading, and confirm-required destructive actions are candidates for separate compound patterns or headless hooks. The value of this work is not making every button identical, but fixing the minimum shared action rules the product must reuse.
