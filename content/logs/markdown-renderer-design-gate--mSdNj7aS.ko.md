---
id: "mSdNj7aS"
slug: "markdown-renderer-design-gate"
type: "log"
language: "ko"
title: "Incident 011: Markdown 렌더러를 디자인 시스템의 관문으로 다시 설계했습니다"
summary: "Atlas와 Lab의 Markdown 렌더링을 흩어진 파서와 raw 스타일에서 공통 MarkdownRenderer와 Text 컴포넌트 매핑으로 옮기고, Mermaid와 GFM 표를 같은 렌더링 관문으로 통과시킨 기록입니다."
createdAt: "2026-06-03T23:30:00+09:00"
updatedAt: "2026-06-03T23:30:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "markdown"
  - "design-system"
  - "typography"
  - "mermaid"
  - "gfm"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "System Protocol"
    order: 10
    tags:
      - "Incident"
      - "Markdown"
      - "Design System"
      - "Typography"
      - "Mermaid"
      - "GFM"
    narrative: "흩어진 Markdown 파서와 raw 스타일을 정리해, 문법은 Markdown으로 쓰되 시각 스타일은 전역 Text 컴포넌트 계약을 통과하도록 만든 렌더링 아키텍처 기록입니다."
  record:
    atlasTime: "Markdown 문법을 디자인 시스템의 입력 계약으로 다시 정리한 시점"
    actualWork: "AtlasNode와 LabPreview의 Markdown 경로를 공통 MarkdownRenderer로 모으고, heading, paragraph, list, code, table, link, mermaid를 Text 컴포넌트와 전용 렌더러에 매핑함"
    remainingCost: "Markdown 문법은 이제 공통 관문을 통과하지만, 상호작용 표와 Lab의 콘텐츠 요소 검증 화면은 별도 아키텍처와 시각 회귀 점검으로 계속 확장해야 함"
    relatedLayers:
      - "surface"
      - "display"
      - "observation"
  relatedDocuments:
    - "xjQyUWtT"
    - "GBlRKsJ2"
    - "0XPAj4Bh"
    - "hDrm6tK2"
  appliedProjectLabels:
    - "MarkdownRenderer"
    - "Design System"
    - "Atlas Incident Archive"
    - "Component Lab"
    - "Mermaid"
    - "GFM Table"
  blocks:
    -
      id: "markdown-renderer-design-gate-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-technical"
      type: "concept"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-diagram"
      type: "diagram"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-insight"
      type: "insight"
      format: "markdown"
    -
      id: "markdown-renderer-design-gate-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:markdown-renderer-design-gate-narrative -->

## Incident Log 011 // Markdown이 더 이상 각자 렌더링되지 않게 만들다

처음 문제는 작아 보였습니다. Atlas에 Mermaid를 넣고 싶었고, 기존 ASCII 흐름도를 다이어그램 문법으로 바꾸면 글을 더 읽기 쉽게 만들 수 있을 것 같았습니다. 그런데 확인해 보니 문제는 Mermaid 하나가 아니었습니다.

Atlas 상세 페이지에는 자체 Markdown 처리 코드가 있었고, Lab 미리보기는 또 다른 경로에서 콘텐츠를 보여주고 있었습니다. 링크, 코드 블록, 목록, 표, 제목이 모두 Markdown이라는 같은 입력을 받지만, 실제로는 같은 레이어를 통과한다고 말하기 어려웠습니다. 전역 텍스트 스타일을 `TextHeading`, `TextBody`, `TextCode`, `TextLabel`로 정리하고 있는 중이라면, Markdown도 그 시스템 바깥에서 따로 스타일을 만들면 안 됐습니다.

그래서 이번 작업의 질문은 Mermaid 지원이 아니라, Markdown 문법을 어디에서 디자인 시스템으로 번역할 것인가가 됐습니다. 답은 공통 렌더러였습니다. Markdown은 `MarkdownRenderer`로 들어오고, 그 안에서 문법별 출력과 스타일 토큰이 결정됩니다. 글 작성자는 Markdown을 쓰지만, 앱은 그 Markdown을 전역 컴포넌트 계약으로 다시 받아들입니다.

<!-- threelight-atlas-block:markdown-renderer-design-gate-technical -->

## Technical Explanation // 문법은 Markdown, 스타일은 Text 컴포넌트

새 구조의 핵심은 Markdown 태그를 곧바로 시각 스타일로 믿지 않는 것입니다. `h1`, `h2`, `p`, `code`, `table` 같은 출력 요소는 문서 구조와 접근성 의미를 전달합니다. 하지만 실제 크기, 굵기, 색상, 여백은 `MarkdownRenderer`가 전역 Text 컴포넌트와 보조 wrapper에 매핑하면서 결정합니다.

이 방식은 두 가지 문제를 동시에 줄였습니다. 첫째, Atlas와 Lab이 같은 Markdown 문법을 서로 다르게 해석할 가능성이 줄었습니다. 둘째, 브라우저 기본 태그 스타일이나 페이지별 raw Tailwind 조합이 전역 텍스트 정책을 덮어쓰는 경로가 줄었습니다.

`react-markdown`은 Markdown AST를 React 컴포넌트로 바꾸는 기본 통로가 되고, `remark-gfm`은 표 같은 GitHub Flavored Markdown 문법을 열어 줍니다. 내부 링크는 React Router `Link`로, 외부 링크는 안전한 `a` 태그로 나뉩니다. 코드 블록은 언어를 보고 일반 코드와 Mermaid를 분기합니다. 이 분기점이 생기면서 Markdown은 더 이상 문자열 치환의 대상이 아니라, 컴포넌트 조립의 입력이 됐습니다.

<!-- threelight-atlas-block:markdown-renderer-design-gate-diagram -->

## System Diagram // Markdown이 통과하는 새 경로

이제 Atlas 글에서 Markdown은 다음 경로를 통과합니다. 같은 문법이 같은 관문을 지나기 때문에, 새로운 스타일 정책은 렌더러 한 곳에서 먼저 검토할 수 있습니다.

```mermaid
flowchart TD
  A[Atlas JSON block] --> B[MarkdownRenderer]
  C[Lab preview content] --> B
  B --> D[react-markdown]
  D --> E[TextHeading / TextBody / TextCode / TextLabel]
  D --> F[Router Link / safe external anchor]
  D --> G[MermaidCodeBlock]
  D --> H[GFM table wrapper]
  G --> I[Diagram tab]
  G --> J[Code tab]
```

여기서 중요한 점은 Mermaid가 별도의 예외가 아니라는 것입니다. ` ```mermaid ` 코드 펜스와 구조화된 `format: 'mermaid'` 블록은 같은 `MermaidCodeBlock`을 사용합니다. 그래서 작성자는 다이어그램을 볼 수도 있고, 필요하면 원본 코드를 확인할 수도 있습니다.

<!-- threelight-atlas-block:markdown-renderer-design-gate-insight -->

## Applied Insight // 태그를 금지하는 대신 기본 스타일을 믿지 않는다

중간에 한 가지 선택지가 있었습니다. `Text` 컴포넌트 안에서 `as="h1"` 같은 사용을 막아 HTML heading 태그 자체를 피할 수도 있었습니다. 이 방법은 기본 스타일 오버라이딩 문제를 원천적으로 줄이지만, 문서 구조와 접근성 의미를 표현할 때 매번 다른 우회로가 필요합니다.

이번에는 다른 결정을 했습니다. 태그는 구조를 표현하도록 남기되, 태그 기본 스타일은 전역 reset과 Text 컴포넌트 매핑으로 믿지 않게 만들었습니다. 특히 `src/components/lab`에는 제한적으로 스타일을 도입하기로 한 상태였기 때문에, Markdown 내부 문법과 전역 컴포넌트를 연결하는 중간 레이어를 두는 편이 더 자연스러웠습니다.

결과적으로 `as`는 아무 스타일이나 반영하는 토큰이 아니라, 어떤 HTML 요소로 출력할지 알려주는 구조 힌트에 가깝습니다. MarkdownRenderer 안에서는 특정 문법이 특정 Text variant로만 지나가도록 제한하고, 페이지는 그 결과물을 받아 배치만 담당합니다. 이 경계가 있어야 Lab과 Atlas가 같은 텍스트 정책을 공유하면서도 각 화면의 역할을 유지할 수 있습니다.

<!-- threelight-atlas-block:markdown-renderer-design-gate-cost -->

## Remaining Cost // 표와 검증 화면은 아직 다음 단계입니다

이번 작업으로 Markdown 렌더링의 기본 경로는 정리됐지만, 남은 비용도 분명합니다.

첫째, GFM 표는 이제 읽을 수 있는 HTML table로 렌더링됩니다. 하지만 정렬, 필터, 작은 화면 카드 변환, 셀 단위 상호작용이 필요한 표는 단순 Markdown 표만으로 해결하기 어렵습니다. 그 영역은 ISSUE-025의 마크다운 입력형 동적 테이블 아키텍처로 이어져야 합니다.

둘째, Markdown 요소가 늘어날수록 Lab에서 검증해야 할 조합도 늘어납니다. 제목, 본문, 목록, 링크, 코드, Mermaid, 표가 한 화면에서 함께 있을 때 여백과 대비가 깨지지 않는지 확인하는 콘텐츠 요소 뷰어가 필요합니다.

셋째, Atlas 작성 지침도 렌더러의 현재 능력과 계속 같은 말을 해야 합니다. 이번에 `_docs/world/README.md`를 갱신한 이유가 여기에 있습니다. 글 작성 규칙이 예전 렌더러를 설명하면, 다음 작성자는 다시 ASCII 흐름도와 임시 스타일로 돌아갈 수 있습니다. 렌더러와 지침은 같이 움직여야 합니다.
