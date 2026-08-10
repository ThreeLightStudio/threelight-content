---
id: "SRFiFBd3"
slug: "markdown-renderer-security-and-diagrams"
type: "log"
language: "ko"
title: "Incident 015: 마크다운 내 임의 HTML 차단 및 Mermaid/표 구문의 컴포넌트 매핑 설계를 적용했습니다"
summary: "마크다운 문자열 내에 임의로 주입된 HTML 렌더링을 차단하고, 다이어그램(Mermaid)이나 표(Table) 문법을 가로채어 전용 리액트 컴포넌트로 깔끔하게 변환해 주는 통합 렌더러 설계 기록입니다."
createdAt: "2026-06-06T20:07:19+09:00"
updatedAt: "2026-06-06T20:07:19+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "markdown"
  - "mermaid"
  - "xss"
  - "parser"
  - "security"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "System Protocol"
    order: 14
    tags:
      - "Incident"
      - "Markdown"
      - "Mermaid"
      - "XSS"
      - "Parser"
      - "Security"
    narrative: "보안과 표현력의 균형을 위해 공통 MarkdownRenderer 관문을 구축하고 디자인 시스템과 연동해 가독성을 보장하는 기록입니다."
  record:
    atlasTime: "글을 렌더링할 때 임의 HTML 태그 사용을 걸러내고, 다이어그램과 표 구문을 커스텀 React 컴포넌트로 바꾸어 출력하도록 정비한 시점"
    actualWork: "공통 마크다운 렌더러를 전면 개편하여 임의 HTML 출력을 비활성화하고, 다이어그램 블록과 가로 스크롤 표 기능을 마크다운 문법 구조에 1:1 매핑함"
    remainingCost: "다이어그램 패키지로 인한 초기 JS 번들 크기 증가를 막기 위해 향후 비동기 지연 로딩(dynamic import) 및 렌더링 지연 로더 아키텍처를 점검해야 합니다."
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
    - "Markdown"
    - "Mermaid"
    - "Security"
    - "UI Optimization"
  blocks:
    -
      id: "markdown-renderer-security-and-diagrams-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-technical"
      type: "concept"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-insight"
      type: "insight"
      format: "markdown"
    -
      id: "markdown-renderer-security-and-diagrams-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-narrative -->

## Incident Log 015 // 마크다운의 컴포넌트 스위칭과 안전한 텍스트 렌더링

Atlas와 Changelog를 작성할 때, 우리는 시각적 가독성을 한층 더 올리고 싶었습니다. 특히 흐름을 설명하기 위한 Mermaid 다이어그램이나 표(Table)는 마크다운 안에서 동적으로 표현되어야 했습니다.

그러나 마크다운 내에 임의의 HTML이나 스타일 태그 입력을 허용하는 것은 XSS 위협과 전역 디자인 일관성 훼손으로 이어지곤 했습니다. 또한 마크다운 본문의 일반 글자와 표 안의 글자들이 우리가 지정한 엄격한 가독성 가이드라인(14px 미만 금지 등)을 벗어나 제각기 다른 크기로 렌더링되는 허점이 드러났습니다.

이를 풀기 위한 중심 질문은 다음과 같았습니다.
**'보안 위협이 되는 임의 HTML 입력을 원천 차단하면서도, 다이어그램과 표 같은 풍부한 요소를 검증된 리액트 컴포넌트 조합으로 어떻게 안전하게 렌더링할 것인가?'**

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-technical -->

## Technical Explanation // AST 파싱 스위칭 및 커스텀 컴포넌트 격리

우리는 마크다운 렌더링을 일관되게 제어하는 공통 마크다운 렌더러를 설계했습니다.

첫째, 마크다운 내부에서 임의의 HTML 태그 해석을 원천 차단했습니다. HTML 파싱 플러그인을 배제하여 마크다운이 오직 문자열과 마크다운 문법으로만 안전하게 해석되도록 묶고, 표준 마크다운 태그들은 공통 타이포그래피 컴포넌트(제목, 본문, 인라인 코드 등)로 1:1 연결했습니다.

둘째, HTML 마크업 대신 표준 코드 펜스(mermaid)와 GFM 표 문법을 사용하도록 하고, 렌더러가 이를 파싱하는 과정에서 리액트 전용 컴포넌트(대화형 다이어그램 블록, 반응형 표 컴포넌트)로 동적으로 바꿔 끼우도록 구조를 짰습니다.

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-diagram -->

## System Diagram // 마크다운 렌더링 파이프라인 구조

마크다운 입력이 임의 HTML 제한 및 컴포넌트 매핑을 거쳐 최종 화면에 도달하는 경로는 다음과 같습니다. AST 수준의 변환 흐름을 명시합니다.

```mermaid
sequenceDiagram
  autonumber
  participant I as Raw Markdown String
  participant G as MarkdownRenderer Gateway
  participant P as Markdown AST Parser
  participant C as Custom Component Mapper
  participant O as Final UI Components

  I->>G: 1. 원시 마크다운 문자열 입력
  G->>G: 2. 임의 HTML 해석 배제<br/>(파싱 플러그인 차단)
  G->>P: 3. 안전한 마크다운 전달
  P->>P: 4. GFM 지원 AST 트리 구성
  P->>C: 5. AST 노드 분석 및<br/>React 컴포넌트 매핑 요청
  alt 제목 / 본문 노드인 경우
    C->>O: 6a. 타이포그래피 컴포넌트 렌더링
  else 코드 블록 중 mermaid 노드인 경우
    C->>O: 6b. 대화형 다이어그램 듀얼 뷰어 렌더링
  else 표(Table) 구문인 경우
    C->>O: 6c. 가로 스크롤 대응<br/>고립형 테이블 렌더링
  end
```

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-insight -->

## Applied Insight // 100% 접근성 준수와 컴포넌트 매핑 일괄 제어

마크다운 렌더링의 통합 관문 구축으로 이뤄낸 결과는 뚜렷했습니다.

- **마크다운 내 텍스트 가독성 가이드라인 준수율**: **100%** (모든 마크다운 마크업이 지정된 타이포그래피 컴포넌트로 강제 바인딩)
- **임의 HTML 주입 차단**: **100%** (HTML 파싱 기능을 배제하고 표준 마크다운 구문으로만 해석)

이제 글 작성자는 일반적인 마크다운 문법에 맞춰 문서를 작성하기만 하면, 자동으로 모바일 반응형 가로 스크롤과 라이트/다크 테마가 적용된 다이어그램 및 표를 화면에 그려낼 수 있게 되었습니다.

<!-- threelight-atlas-block:markdown-renderer-security-and-diagrams-cost -->

## Remaining Cost // 렌더러 비대화와 3rd Party 라이브러리 번들 크기

그러나 마크다운 렌더러에 모든 시각 요소 매핑 규칙이 집중되면서 렌더러 한 곳에 너무 많은 매핑 규칙이 쏠리는 관리 비용(Remaining Cost)이 남았습니다. 특히 다이어그램 라이브러리는 번들 크기가 매우 커서, 전체 애플리케이션의 초기 LCP(Largest Contentful Paint) 속도를 떨어뜨릴 우려가 있습니다.

향후 다이어그램 렌더링 컴포넌트를 완전히 비동기 지연 로딩(dynamic import)으로 분리하고 로더 스켈레톤을 촘촘히 엮어야 하는 고민이 여전히 숙제로 남아 있습니다.
