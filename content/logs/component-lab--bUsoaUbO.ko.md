---
id: "bUsoaUbO"
slug: "component-lab"
type: "log"
language: "ko"
title: "Incident 002: 무겁고 느린 도구 대신, 호환성 걱정 없는 나만의 built-in 스토리북을 직접 구현해 봤습니다"
summary: "디자인 시스템 컴포넌트를 프레임워크와 분리된 Vanilla 상태로 격리하여 테스트할 수 있도록 설계된 빌트인 스토리북(Component Lab)의 설계 및 구현 과정을 다룹니다."
createdAt: "2026-05-28T02:00:00+09:00"
updatedAt: "2026-05-28T02:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "sandbox"
  - "aesthetics"
  - "scaling-engine"
  - "headless"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "Narrative Note"
    order: 2
    tags:
      - "Incident"
      - "Sandbox"
      - "Aesthetics"
      - "Scaling Engine"
      - "Headless"
    narrative: "외부 스토리북 패키지 도입의 유지보수 부담을 거부하고 스튜디오 전용 상태 워크벤치와 실시간 CSS 스케일 배율 축소 엔진을 직접 빌딩한 기록입니다."
  record:
    atlasTime: "Studio System 초기 기록 / Component Lab 활성화 단계"
    actualWork: "외부 도구의 의존성 없이 로컬 렌더링 검증이 가능한 헤드리스 워크벤치 설계 및 CSS Scale 기반 뷰포트 배율 엔진 구현"
    remainingCost: "스튜디오 전용 컴포넌트 명세와 실제 코드의 이중 관리 부담 및 동일 DOM 내 렌더링으로 인한 스타일 격리 한계"
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Component Lab Sandbox"
  blocks:
    -
      id: "incident-002-narrative"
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
<!-- threelight-atlas-block:incident-002-narrative -->

## Incident Log 002 // 무겁고 느린 외부 도구 대신 빌트인 스토리북을 선택한 이유

GNB 헤더나 언어 전환기처럼 화면 최상단에 고정되어 사이트 전반의 흐름을 좌우하는 공통 컴포넌트들을 설계하면서 심각한 번거로움을 겪었다. 이 컴포넌트들은 다른 여러 페이지들의 상태 및 레이아웃에 깊게 얽혀 있었기 때문에, 스타일을 미세 조정하거나 반응형 브레이크포인트에 따른 인터랙션을 독립적으로 테스트하기가 매우 어려웠다.

일반적으로 업계에서 많이 쓰이는 스토리북(Storybook) 같은 무거운 컴포넌트 뷰어 라이브러리를 도입하는 방법도 있었다. 하지만 개인 스튜디오 포트폴리오 사이트라는 제한된 리소스 환경에서, 무거운 외부 의존성 패키지를 추가로 설치하고 빌드 파이프라인을 복잡하게 조율하는 방식은 유지보수 부담만 가중시킬 뿐이었다. 우리는 더 가볍고, 다른 페이지와 호환성 걱정이 없으며, 전역 시스템 제약(격자망, 발광 모드)과 실시간 연동되는 빌트인 컴포넌트 실험대를 직접 구현하기로 결정했다.

이 기록은 무거운 상용 도구에 의존하는 대신 스튜디오 본체 내부에서 완전히 독립적으로 동작하도록 설계된 가벼운 컴포넌트 연구실(Component Lab)을 구축해 나간 비하인드 스토리다.

이 빌트인 스토리북의 실제 동작과 사양은 스튜디오 콘솔의 [컴포넌트 연구실(threelight-studio.com/lab)](https://threelight-studio.com/lab)에서 직접 가변 속성을 제어하며 테스트해 보실 수 있습니다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // 헤드리스 상태 관리와 CSS Scale 축소 엔진 구현

컴포넌트 연구실의 핵심 구현은 '제어되지 않는 순수 사양'과 '제어되는 시스템 상태' 사이의 경계를 다루는 일이었다.

첫째, 우리는 헤드리스 상태 관리기(`useComponentWorkbenchState`)를 구축했다. 사이드바의 열림 여부, 선택된 컴포넌트, 뷰포트의 폭, 컴포넌트별 가변 속성(variants), 그리고 현재 활성화된 코드 탭 같은 상태들을 하나의 경계 안에서 선언적으로 관리하고자 했다. 이렇게 함으로써 UI 컴포넌트들의 렌더링에만 집중하는 뷰 포트와 조작 패널이 명확하게 역할을 나눌 수 있었다.

둘째, 순수 마크업 사양과 실시간 변환의 조율이다. 연구실에서는 다국어 키(`[[t.gnbLab]]`)와 속성 변환자(`__GLOW_CLASS__` 등)가 포함된 Vanilla HTML 문자열을 들고 있다. 사용자가 제어판에서 값을 바꾸면 정규식과 매핑 로직이 즉시 작동하여 실시간으로 클래스를 교체하고 번역을 채워 넣어 실제 마크업 코드를 완성한다. 이 방식은 React 없이도 완벽하게 작동하는 순수 UI 사양을 보존하는 동시에, 샌드박스에서 즉각적인 피드백을 주도록 만들었다.

셋째, 동적 축소 렌더링(CSS Scale Engine)의 구현이다. 1280px이나 1024px 같은 데스크톱 뷰포트를 모바일 기기나 작은 노트북 화면에서 테스트하려고 하면 필연적으로 컨테이너 영역 밖으로 화면이 삐져나가게 된다. 일반적인 iframe이나 단순 가로 스크롤은 조작 환경을 해친다. 이 문제를 해결하기 위해 우리는 축소 엔진을 설계했다. 렌더 덱의 실제 너비(`containerWidth`)와 사용자가 선택한 타겟 너비(`targetWidth`)를 비교하여, 렌더 덱에 `transform: scale(scaleFactor)`와 `transformOrigin: "top center"`를 적용하여 레이아웃 깨짐 없이 비례를 유지한 채 표시하도록 했다.

넷째, 전역 시스템 설정의 실시간 동기화다. 연구실 내부의 컴포넌트 렌더 덱은 스튜디오 본체의 전역 상태(`SiteSettingsProvider`)와 결합되어 있다. 배경의 그리드 격자나 브랜드 발광 상태가 변경되면 컴포넌트의 샌드박스 내부에도 실시간으로 반영된다. 컴포넌트는 격리되어 있지만, 스튜디오 본체의 런타임 물리 환경과는 실시간으로 에너지를 주고받는 구조를 만든 것이다.

```mermaid
flowchart TD
  SSP["SiteSettingsProvider<br/>전역 환경 (Glow, Grid, Lang)"]
  UCW["useComponentWorkbenchState<br/>헤드리스 조작 콘솔"]
  RP["Regex 파서"]
  SE["Scale 엔진"]
  GS["전역 상태값"]
  PH["parsedHTML (순수 HTML)"]
  LP["LabPreview 컴포넌트 렌더 덱<br/>transform: scale() 적용"]
  SSP -->|실시간 동기화| UCW
  UCW -->|1. 템플릿 주입| RP
  UCW -->|2. 배율 실시간 계산| SE
  UCW -->|3. 환경 정렬| GS
  RP -->|클래스/번역 치환| PH
  SE -->|scaleFactor 산출| LP
  GS -->|Grid/Glow 연동| LP
  PH --> LP
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // Vanilla 마크업 명세 이중 관리와 DOM 격리의 한계

이 연구실은 컴포넌트를 격리하고 상호작용을 보장하는 든든한 실험대를 제공했지만, 동시에 앞으로 관리해야 할 비용도 남겼다.

첫째, 마크업 사양의 이중 관리 비용이다. 새로운 컴포넌트를 설계하고 연구실에 추가할 때마다, 실제 서비스에 쓰이는 React 구현체 코드와 연구실 템플릿에 들어갈 Vanilla HTML 코드 스니펫을 각각 작성하고 일치시켜야 한다. 이 과정에서 한쪽만 수정되고 다른 한쪽은 누락되는 명세 불일치가 발생할 위험이 항상 존재한다.

둘째, 환경의 완벽한 격리 수준이다. 현재 컴포넌트 연구실은 별도의 iframe이 아닌 동일한 DOM 트리 위에 렌더 덱을 띄우고 있다. 이는 상호작용 속도가 빠르고 렌더 덱 구성이 단순하다는 장점이 있지만, 전역 CSS나 테마 스타일이 서로 번지거나 격리되어야 할 스크립트 실행이 간섭을 일으킬 여지를 완전히 차단하지는 못한다. 사이트가 더 커진다면 샌드박스를 안전하게 격리할 추가적인 샌드박스 봉쇄 기법이 요구될 것이다.

셋째, 가변 속성의 수동 인덱싱 비용이다. 컴포넌트의 properties 배열과 옵션 클래스 매핑은 수동으로 작성되어 있다. 컴포넌트 사양이 늘어날수록 이 메타데이터 역시 비대해져 JS 번들 크기를 늘리는 원인이 될 수 있다. 향후 구성 사양이 늘어난다면 컴포넌트 정의를 동적으로 청크 분할(Dynamic Imports)하여 필요할 때만 로드되도록 변경하는 최적화 비용이 따를 것이다.
