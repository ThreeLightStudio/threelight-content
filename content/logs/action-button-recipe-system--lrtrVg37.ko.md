---
id: "lrtrVg37"
slug: "action-button-recipe-system"
type: "log"
language: "ko"
title: "Incident 016: 버튼 스타일을 ActionButton recipe 시스템으로 통합했습니다"
summary: "버튼 스타일을 화면마다 직접 조립하지 않고 ActionButton 컴포넌트와 recipe registry로 통합해, 접근성 텍스트 규칙과 상태별 시각 언어를 한 곳에서 관리한 기록입니다."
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
    narrative: "화면마다 반복되던 CTA 스타일을 의미 기반 컴포넌트 API로 고정해 디자인 시스템 포털화의 첫 파일럿 경계를 만든 기록입니다."
  record:
    atlasTime: "버튼이 개별 화면의 Tailwind 조합에서 디자인 시스템 recipe로 이동한 시점"
    actualWork: "ActionButton 컴포넌트, actionButtonRecipes, actionButtons 디자인 토큰을 도입하고 Header, Atlas, Ideas, Project detail 등 여러 화면의 버튼 사용을 공통 API로 정리했습니다."
    remainingCost: "현재 recipe는 링크, 버튼, 크기, 톤을 잘 묶지만 아이콘 위치, 로딩 상태, 위험 행동 확인 같은 복합 interaction 상태는 아직 더 명시적인 패턴이 필요합니다."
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

## Incident Log 016 // 버튼을 화면 장식에서 시스템 규칙으로 옮기다

이번 릴리즈 전까지 주요 행동 버튼은 각 화면에서 직접 `className`을 조립하는 방식으로 흩어져 있었습니다. Header의 링크, Ideas의 실행 버튼, Atlas의 이동 버튼, 프로젝트 상세 페이지의 CTA가 같은 의미의 행동을 표현하면서도 서로 다른 여백, 폰트, 색 대비, hover 처리를 가지고 있었습니다.

문제는 단순한 중복이 아니었습니다. 텍스트 접근성 규칙이 강해질수록 버튼 내부 텍스트도 `TextAction` 계열과 연결되어야 했고, 상태별 색상은 디자인 시스템 토큰과 함께 움직여야 했습니다. 화면마다 버튼을 고치면 시각 언어가 쉽게 벌어지고, 나중에 Component Lab에서 상태를 검증하기도 어려워졌습니다.

중심 질문은 다음이었습니다.
**'버튼의 시각 톤과 텍스트 접근성 규칙을 화면마다 기억하지 않고, 제품 전체에서 재사용 가능한 행동 단위로 만들 수 있을까?'**

<!-- threelight-atlas-block:action-button-recipe-technical -->

## Technical Explanation // 토큰, recipe, 컴포넌트 API의 3단 분리

구조는 세 단계로 나누었습니다.

1. `src/design-system/actionButtons.ts`는 실제 Tailwind class 토큰을 보관합니다.
2. `src/components/common/actionButtonRecipes.ts`는 tone, size, text variant의 조합을 선언합니다.
3. `src/components/common/ActionButton.tsx`는 `href`, `to`, native button을 같은 외부 API로 받으며 내부 텍스트를 `TextAction`으로 렌더링합니다.

이 분리 덕분에 화면 컴포넌트는 더 이상 hover 색상이나 disabled opacity를 직접 외우지 않습니다. 대신 `tone="primary"`, `tone="success"`, `size="md"`처럼 의미 중심의 선택지만 전달합니다.

<!-- threelight-atlas-block:action-button-recipe-cost -->

## Remaining Cost // 버튼 API가 커지는 순간의 경계

ActionButton은 단순 행동을 안정적으로 통합했지만, 앞으로 모든 버튼 문제를 하나의 컴포넌트에 밀어 넣으면 API가 금방 비대해질 수 있습니다.

아이콘 버튼, split action, async loading, confirm-required destructive action은 별도의 compound pattern이나 headless hook으로 분리할 후보입니다. 이번 작업의 의미는 모든 버튼을 하나로 만드는 것이 아니라, 제품 전체에서 공유해야 하는 최소 행동 규칙을 먼저 고정한 데 있습니다.
