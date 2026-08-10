---
id: "gl8SBnk4"
slug: "text-accessibility-ast-linter"
type: "log"
language: "ko"
title: "Incident 013: 디자인 시스템 타이포그래피 가독성을 정적으로 검사하는 AST 린터를 구축했습니다"
summary: "텍스트 접근성 규칙(14px 미만 폰트 사용 제한, 저대비 스타일 차단)을 빌드 타임에 확실히 강제하기 위해, 추상 구문 트리(AST) 분석을 결합한 정적 검사 파이프라인을 구축한 이야기입니다."
createdAt: "2026-06-06T20:07:00+09:00"
updatedAt: "2026-06-06T20:07:00+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "ast"
  - "typescript"
  - "linter"
  - "accessibility"
  - "build-pipe"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "System Protocol"
    order: 12
    tags:
      - "Incident"
      - "AST"
      - "TypeScript"
      - "Linter"
      - "Accessibility"
      - "Build Pipe"
    narrative: "수동 리뷰 대신 AST 파서를 사용하여 가독성 가이드라인을 원천 자동 검증하고 배포 실패율을 낮추는 린팅 아키텍처 작업입니다."
  record:
    atlasTime: "텍스트 접근성 검사를 사람이 직접 하던 코드 리뷰에서 AST 기반 정적 검사기로 전환한 시점"
    actualWork: "추상 구문 트리(AST) 분석을 적용한 가독성 검증 도구를 만들어, JSX 소스 상에 날것으로 방치된 텍스트와 금지된 폰트 크기 클래스를 자동으로 탐지하고 빌드를 제한함"
    remainingCost: "정적 분석 규칙이 검사 제외 대상 파일 목록(화이트리스트)에 수동으로 의존하고 있어, 외부 UI 라이브러리를 새로 들여올 때마다 오탐지를 막기 위한 예외 처리 부담이 있습니다."
    relatedLayers:
      - "surface"
      - "observation"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
    - "Accessibility"
    - "Linter"
    - "AST"
    - "Quality Assurance"
  blocks:
    -
      id: "text-accessibility-ast-linter-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-technical"
      type: "concept"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-insight"
      type: "insight"
      format: "markdown"
    -
      id: "text-accessibility-ast-linter-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:text-accessibility-ast-linter-narrative -->

## Incident Log 013 // 디자인 시스템 텍스트 접근성을 정적 분석으로 감시하다

우리는 모든 정보가 모두에게 명확히 전달되어야 한다는 철학을 지키기 위해, 텍스트 크기를 최소 14px로 유지하고 저대비 폰트 조합을 제한하는 엄격한 텍스트 접근성 규칙을 세웠습니다.

그러나 아무리 강력한 규칙을 선언해도, 인간과 AI 에이전트 모두 개발 도중 깜빡하고 `text-xs`나 임의의 `text-[10px]`를 클래스명에 집어넣는 실수를 범하곤 했습니다. 코드 리뷰 과정에서 수동으로 이를 검증하는 것은 규칙을 깜빡 놓치기 일쑤였고, 브라우저에서 런타임에 경고를 띄우는 방식은 화면 렌더링에 부담을 주고 배포 전에 차단하기도 어려웠습니다.

우리의 고민은 여기서 출발했습니다.
**'런타임 성능 저하 없이, 그리고 사람의 실수에 의존하지 않고, 디자인 시스템 텍스트 접근성 가이드를 소스 코드 레벨에서 완벽하게 자동 검증할 수는 없을까?'**

<!-- threelight-atlas-block:text-accessibility-ast-linter-technical -->

## Technical Explanation // 추상 구문 트리(AST)를 활용한 JSX 검증

우리는 단순히 텍스트 파일을 정규식으로 읽는 수준을 넘어, 소스 코드의 문법 구조를 완벽히 이해하는 AST(Abstract Syntax Tree) 분석 도구를 만들었습니다.

TSX/JSX 파일의 파스 트리를 분석하고, 디자인 시스템이 정의한 지정 텍스트 컴포넌트(`TextDisplay`, `TextHeading`, `TextBody` 등) 바깥에서 날것으로 정의된 텍스트 노드(`JSXText`)를 잡아내도록 짰습니다. 또한 Tailwind 클래스에서 `text-xs`나 `text-muted-ghost`처럼 가이드라인에 위배되는 스타일 토큰 조합이 속성에 포함되어 있는지 감지하여 빌드 전에 빌드 에러를 내도록 조치했습니다.

<!-- threelight-atlas-block:text-accessibility-ast-linter-diagram -->

## System Diagram // 정적 검사 파이프라인 흐름

정적 검사 파이프라인의 흐름은 다음과 같습니다. 개발자가 코드를 커밋하거나 통합 품질 검사 태스크를 실행할 때, AST 파서가 가이드를 위반한 코드를 원천 감지합니다.

```mermaid
sequenceDiagram
  autonumber
  participant D as Developer / Agent
  participant G as Text Readability Guard
  participant P as typescript-estree Parser
  participant R as AST Rule Checker

  D->>G: 1. 코드 검사 요청 (bun run check)
  G->>P: 2. TSX/JSX 소스 코드 전달
  P->>P: 3. 구문 분석 및<br/>AST 노드 트리 생성
  G->>R: 4. AST 노드 순회 및<br/>규칙 검사
  alt 노드가 타이포그래피 컴포넌트가 아닌<br/>일반 JSX 텍스트인 경우
    R-->>G: 5a. 원시 텍스트 에러 보고
  else className 속성에 차단 대상 토큰이 있는 경우<br/>(예: text-xs)
    R-->>G: 5b. 가독성 접근성 위반 보고
  else 규칙을 모두 준수하는 경우
    R-->>G: 5c. 검증 통과(Pass) 보고
  end
  G-->>D: 6. 최종 린트 결과 피드백 및<br/>빌드 차단 (에러 발생 시)
```

<!-- threelight-atlas-block:text-accessibility-ast-linter-insight -->

## Applied Insight // 0ms의 오버헤드로 보장하는 가독성

정적 분석 도입 이후의 효과는 대단했습니다. 검사 런타임 오버헤드는 0ms로 아무런 부담이 없었고, 체크되지 않은 위반이 배포되는 경로를 원천 차단하여 위반 누출을 0건으로 막았습니다.

이 정적 분석기는 단순한 강제를 넘어, 에이전트가 코드를 짤 때 접근성 사양을 스스로 학습하고 수정하는 훌륭한 피드백 루프 역할을 하고 있습니다.

<!-- threelight-atlas-block:text-accessibility-ast-linter-cost -->

## Remaining Cost // 정적 파싱의 한계와 화이트리스트 관리

하지만 정적 분석의 한계로 인한 비용(Remaining Cost)이 따릅니다. 예를 들어 외부 라이브러리에서 직접 가져오는 컴포넌트의 가시적인 텍스트 노드나 SVG 내부 `<text>`의 폰트 사이즈는 파서가 정적으로 찾아내기 어렵습니다.

이 때문에 검사 제외 화이트리스트 관리가 불가피하며, 린터 룰이 과도하게 빡빡해질 경우 개발 속도를 더디게 만들 수 있어 규칙의 유연성과 검증 강도 사이에서 꾸준히 규칙을 다듬어 가야 합니다.
