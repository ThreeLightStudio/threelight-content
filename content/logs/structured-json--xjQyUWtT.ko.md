---
id: "xjQyUWtT"
slug: "structured-json"
type: "log"
language: "ko"
title: "Incident 004: 마크다운 파일 대신 굳이 JSON으로 글을 쓰기 시작한 이유"
summary: "글을 작성할 때 널리 쓰이는 마크다운(.md) 포맷 대신 구조화된 JSON(.json) 스키마 방식을 전격 도입하여, 다국어 번역 데이터와 상세 블록 메타데이터를 파싱 오버헤드 없이 정적 타입으로 다룬 과정을 다룹니다."
createdAt: "2026-05-28T04:00:00+09:00"
updatedAt: "2026-05-28T04:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "data-architecture"
  - "static-imports"
  - "type-safety"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 4
    tags:
      - "Incident"
      - "Data Architecture"
      - "Static Imports"
      - "Type Safety"
    narrative: "익숙하고 편안한 마크다운 집필 에디터를 과감히 해체하고, 제로 파서 오버헤드와 완벽한 정적 타입 안정성을 확보한 아키텍처 전환기입니다."
  record:
    atlasTime: "Studio System 초기 기록 / 콘텐츠 데이터 아키텍처 수립 단계"
    actualWork: "마크다운 기반 렌더링 한계를 분석하고, 다국어 매핑 및 블록 타입 선언이 내장된 Atlas 전용 JSON 정적 데이터 파이프라인 구축"
    remainingCost: "글을 쓸 때 일반 에디터 대신 엄격한 JSON 문법과 타입 스키마 규격을 수동으로 직접 준수해야 하는 집필 오버헤드 비용"
    relatedLayers:
      - "surface"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-004-narrative"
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
<!-- threelight-atlas-block:incident-004-narrative -->

## Incident Log 004 // 마크다운 파일 대신 굳이 JSON으로 글을 쓰기 시작한 이유

포트폴리오와 함께 가동될 지식 기록소(Atlas)를 기획하면서 글을 담을 데이터 포맷을 정해야 했다. 개발자로서 가장 먼저 떠오른 것은 당연히 마크다운(.md) 파일이었다. 일반적인 텍스트 에디터나 블로깅 환경에서 마크다운은 문서를 편집하기에 가장 직관적이고 편안한 환경을 제공하기 때문이다.

하지만 실제 기록실(Atlas)의 세부 설계에 들어가자마자 마크다운의 한계에 부딪혔다. 우리가 필요로 했던 기록은 단순한 긴 줄글이 아니었다. 한 사건 안에서 국문(KO)과 영문(EN) 번역이 완벽하게 대칭되어야 했고, 날짜와 관련 레이어 같은 풍부한 메타데이터가 붙어야 했다. 또한 본문 내에서도 평범한 마크다운 문단 외에 터미널형 코드 로그, 다이어그램, 인사이트 노트 등 계층과 타입이 엄격하게 구분된 블록 단위 렌더링이 요구되었다.

이 모든 요구사항을 단일 `.md` 파일 안에 욱여넣으려면 복잡한 Frontmatter 문법을 남발하거나, MDX 또는 독자적인 커스텀 문자열 분할 파서를 직접 개발해야만 했다. 이는 빌드 흐름을 무겁게 만들고, 런타임 상에서 파싱 오버헤드를 늘리는 결정이었다. 이에 우리는 텍스트 에디터의 익숙한 집필 편의성을 포기하고, 정적 타입 안정성과 다국어 확장성을 완벽하게 보장하는 구조화된 JSON(.json) 데이터 아키텍처로 방향을 완전히 선회했다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // 커스텀 파서 없이 구현하는 다국어 블록 스키마

우리는 추가적인 파서 라이브러리 없이 브라우저와 빌드 엔진의 정적 임포트 기능을 극대화하기 위해 세 가지 설계를 채택했다.

첫째, 다국어 1:1 대칭 매핑 스키마 구축이다. 각 메타데이터와 본문 텍스트의 키 아래에 `{ ko: string, en: string }` 구조의 로컬라이즈 타입을 직접 정의했다. 덕분에 다국어 스위치가 작동할 때 번거롭게 두 개의 마크다운 파일을 교체하며 로드하는 일 없이, 단일 데이터 구조 안에서 실시간 언어 상태 변화에 즉시 반응(Reactive)할 수 있게 되었다.

둘째, 엄격한 블록 타입 및 포맷 명세 선언이다. 각 에피소드 본문을 `blocks` 배열로 나누고 개별 블록마다 `type`('narrative' | 'concept' | 'diagram' | 'insight')과 `format`('markdown' | 'text' | 'mermaid' | 'code')을 명시적으로 선언했다. 이 사양은 `src/data/atlas/types.ts`의 TypeScript 타입 가드로 완벽하게 보호된다. 렌더러는 들어온 JSON을 단순 루프를 돌며 타입에 맞는 컴포넌트로 분기하여 안전하게 그릴 수 있게 되었다.

셋째, 제로 오버헤드 정적 빌드 흐름 확보다. 복잡한 런타임 MDX 컴파일러나 커스텀 정규식 스플리터 없이, Vite와 TypeScript가 JSON 파일을 네이티브 자바스크립트 객체로 즉시 빌트인하여 컴포넌트 내부에서 즉시 소비한다. 이 덕분에 번들 빌드 크기와 tsc 타입체크 속도를 최상으로 가볍게 유지할 수 있었다.

```mermaid
flowchart TD
  subgraph old["기존 구상: 마크다운 파일 (.md)"]
    O1["익숙하고 편한 집필 환경"]
    O2["다국어 번역 및 블록 메타데이터 구조화 불가"]
    O3["MDX 또는 복잡한 Frontmatter 파서 도입 → 오버헤드"]
  end
  subgraph new["현재 채택: 구조화된 JSON (.json)"]
    N1["key-value 레벨에서 ko/en 다국어 결합 번역 제공"]
    N2["메타데이터 및 본문 블록의 엄격한 스키마 타입 선언"]
    N3["파서 없이 Vite/tsc가 네이티브 정적 파일로 임포트"]
  end
  old -->|방향성 전환| new
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // 엄격한 스키마 준수 비용과 데이터 왜곡 방지

이 구조적 JSON 아키텍처는 제로 오버헤드와 완벽한 스키마 안정성을 선사했지만, 그에 따른 비용도 남겼다.

첫째, 집필 오버헤드 비용이다. 더 이상 마크다운 에디터나 워드프로세서 같은 일반 도구를 사용해 글을 쓸 수 없다. 모든 문장과 단락은 이스케이프 문자(`\n`, `"` 등) 규격을 충족하는 엄격한 JSON 구조 안에 손으로 직접 닫아 채워 넣어야 한다. 작은 쉼표 누락 하나가 전체 빌드를 정지시킬 수 있으므로 개발 단계에서 구문 분석 검증이 매번 선행되어야 한다.

둘째, 편집 도구의 보완 요구다. 명세와 데이터가 늘어날수록 JSON의 이스케이프 이중 콤마나 번역 불일치 실수를 사람이 모두 걸러내기 힘들어진다. 스튜디오가 대규모 콘텐츠 서비스로 도약하기 위해서는 콘텐츠 작성만을 위한 전 전용 CMS 빌더나 유효성 검사 도구가 장기적으로 요구될 것이다.

셋째, 콘텐츠 크기에 비례하는 초기 메모리 적재 비용이다. 정적 JSON 임포트는 빌드 시 자바스크립트 번들에 바로 임포트되므로, 에피소드가 수백 개로 늘어나면 첫 접근 시 불러와야 하는 초깃값 로드 메모리 압박이 커진다. 훗날 데이터 볼륨이 비대해진다면 데이터셋을 동적으로 청크 분할하는 최적화 비용을 감수해야 할 것이다.
