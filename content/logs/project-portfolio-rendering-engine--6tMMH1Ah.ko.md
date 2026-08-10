---
id: "6tMMH1Ah"
slug: "project-portfolio-rendering-engine"
type: "log"
language: "ko"
title: "Incident 012: 프로젝트 상세 페이지의 중복 마크업을 제거하고 데이터 기반 렌더링 엔진으로 통일했습니다"
summary: "프로젝트 상세 페이지마다 제각기 흩어져 있던 방대한 중복 마크업을 하나의 공통 JSON 구조와 템플릿 엔진으로 마이그레이션하여 포트폴리오 유지보수 비용을 획기적으로 낮춘 리팩토링 기록입니다."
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
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "System Protocol"
    order: 11
    tags:
      - "Incident"
      - "Portfolio"
      - "React"
      - "Refactoring"
      - "JSON Schema"
      - "Clean Code"
    narrative: "개별 컴포넌트의 중복 코드를 제거하고 UI 구조와 데이터를 격리하여 유지보수성을 극대화하고 텍스트 접근성을 일괄 보장하는 아키텍처 작업입니다."
  record:
    atlasTime: "포트폴리오의 900줄 넘는 복잡한 마크업을 하나의 공통 엔진으로 묶어낸 시점"
    actualWork: "각 프로젝트 상세 페이지([Miridih](/projects/miridih), [Rendium](/projects/rendium), [ThreeLight Studio](/projects/threelight-studio))의 중복 컴포넌트들을 공통 레이아웃 템플릿과 다이어그램 섹션으로 추상화하고, 선언적 데이터 레지스트리 기반의 통합 렌더링 파이프라인으로 합침"
    remainingCost: "공통 템플릿을 공유하다 보니 각 프로젝트 페이지에만 들어가는 독특한 디자인(예: 비정형 캔버스 효과 등)을 즉흥적으로 시도하기가 까다로워졌습니다. 새로운 시각 구조가 필요할 때마다 데이터 스키마 타입을 매번 확장해야 하는 제약이 남았습니다."
    relatedLayers:
      - "surface"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Portfolio"
    - "Layout Engine"
    - "Refactoring"
    - "React Architecture"
  blocks:
    -
      id: "project-portfolio-rendering-engine-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "project-portfolio-rendering-engine-technical"
      type: "concept"
      format: "markdown"
    -
      id: "project-portfolio-rendering-engine-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "project-portfolio-rendering-engine-insight"
      type: "insight"
      format: "markdown"
    -
      id: "project-portfolio-rendering-engine-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:project-portfolio-rendering-engine-narrative -->

## Incident Log 012 // 프로젝트 상세 페이지의 900줄짜리 하드코딩 마크업을 지우다

처음 스튜디오 포트폴리오 페이지를 만들 때, 우리는 각 프로젝트의 개성과 고유한 연출을 극대화하고 싶었습니다. [Miridih](https://threelight-studio.com/projects/miridih), [Rendium](https://threelight-studio.com/projects/rendium), [ThreeLight Studio](https://threelight-studio.com/projects/threelight-studio) 본체 페이지가 제각기 다른 마일스톤 흐름과 HUD 레이아웃을 가진 컴포넌트로 구현되었던 것도 그 때문이었습니다.

하지만 프로젝트 내용이 업데이트되거나 번역 문구를 추가해야 할 때마다, 우리는 900줄이 넘는 React 마크업 코드 속을 헤매야 했습니다. 한 군데 스타일을 바꾸면 세 군데 파일에서 동일한 마일스톤 아티클, 메트릭 카드, 타임라인 코드를 일일이 수동으로 찾아 고쳐야 했습니다.

결국 겉으로는 독립적으로 보였던 코드들이 사실은 거의 동일한 레이아웃 패턴을 반복하고 있었고, 이는 번들 크기가 늘어나고 유지보수가 지연되는 결과를 낳았습니다.

우리의 고민은 여기서 출발했습니다.
**'각 프로젝트의 시각적 개성과 브랜드 고유 톤을 희생하지 않으면서도, 중복 마크업을 완전히 제거하고 데이터 중심의 렌더링 엔진으로 통일할 수 있을까?'**

<!-- threelight-atlas-block:project-portfolio-rendering-engine-technical -->

## Technical Explanation // 선언적 스키마 설계와 공통 컴포넌트 레지스트리

우리는 개별 프로젝트 컴포넌트들에서 완전히 UI 렌더링 코드를 도려내기로 했습니다. 대신 프로젝트의 모든 상세 사양을 다국어(ko/en)를 지원하는 선언적 JSON 객체(공통 프로젝트 데이터 레지스트리)로 정의했습니다.

공통 템플릿 엔진 역할을 할 레이아웃 렌더러와 부가 파츠 모듈을 설계하여, 헤더 영역, 성과 카드, 마일스톤 본문, 타임라인 및 HUD 등을 데이터의 형태에 따라 조건부로 렌더링하는 파이프라인을 구축했습니다. 이를 통해 포트폴리오의 일관성과 타이포그래피 규칙을 일괄 제어할 수 있는 중간 레이어를 확보했습니다.

<!-- threelight-atlas-block:project-portfolio-rendering-engine-diagram -->

## System Diagram // 데이터 기반 포트폴리오 렌더링 아키텍처

새롭게 설계된 데이터 기반 포트폴리오 렌더링 구조는 다음과 같습니다. 각 세부 컴포넌트는 일관된 컨텍스트 데이터를 받아 렌더링을 격리 수행합니다.

```mermaid
sequenceDiagram
  autonumber
  participant R as Portfolio Data Registry
  participant P as ProjectDetailPage Router
  participant C as Portfolio Context Provider
  participant T as Shared Layout Templates
  participant S as Sub-Section Renderers

  R->>P: 1. 프로젝트 상세 사양 전달<br/>(JSON 데이터)
  P->>C: 2. 상세 정보 파라미터 주입
  C->>T: 3. 공통 Context 상태 제공
  T->>S: 4. 조건부 UI 섹션 바인딩 및<br/>분기 호출
  Note over S: 헤더, 마일스톤 아티클,<br/>성과 카드, 다이어그램 동적 렌더링
```

<!-- threelight-atlas-block:project-portfolio-rendering-engine-insight -->

## Applied Insight // 라인 수 90% 절감과 유지보수 확장성 확보

이 리팩토링의 가장 큰 결실은 성능 향상과 코드 가독성의 비약적인 개선이었습니다. 개별 프로젝트 마크업 코드 라인 수 평균 90% 이상 절감(기존 900여 줄에서 70여 줄로 축소) 및 중복 UI 로직 감소와 컴포넌트 재사용성을 대폭 확보했습니다.

또한 공통 렌더러가 텍스트 스타일과 여백 규칙을 일괄 관리하므로, 텍스트 가독성 가이드라인(14px 미만 금지 등)을 전역적으로 강제하기가 훨씬 수월해졌습니다. 이제 데이터만 추가하면 새로운 프로젝트 상세 페이지를 단 5분 만에 만들 수 있게 되었습니다.

<!-- threelight-atlas-block:project-portfolio-rendering-engine-cost -->

## Remaining Cost // 템플릿의 일반화와 개별 연출의 타협점

그러나 남은 비용(Remaining Cost)도 명확합니다. 모든 프로젝트가 하나의 공통 렌더링 엔진을 거치다 보니, 특정 프로젝트만을 위한 아주 기발한 인터랙티브 그래픽 요소나 비정형 레이아웃을 중간에 끼워 넣기가 까다로워졌습니다.

앞으로 특이한 섹션 연출이 추가될 때마다 공통 데이터 스키마 타입을 확장하고, 공통 분기 처리를 추가해야 합니다. 템플릿의 일반화와 특수화 사이에서 끊임없이 저울질하며 맞춰가야 합니다.
