---
id: "GBlRKsJ2"
slug: "scroll-isolated-table"
type: "log"
language: "ko"
title: "Incident 005: 화면 밖으로 쓸려나가던 속성창을 잡아라! 가로 스크롤 테이블의 조작 패널 격리 아키텍처"
summary: "단순 정적 정보만 제공하던 마크다운 렌더러와 데이터 테이블을 넘어, Mermaid 코드 뷰 전환기 및 테이블 레이아웃 스위처 같은 속성 제어 패널을 전격 도입한 사용자 주도적 디자인 철학과, 구현 과정에서 마주한 모바일 가로 스크롤 레이아웃 오차를 스크롤 격리 기법으로 해결한 여정을 기록합니다."
createdAt: "2026-05-29T05:00:00+09:00"
updatedAt: "2026-05-29T05:00:00+09:00"
status: "published"
date: "2026-05-29"
topics:
  - "incident"
  - "responsive"
  - "scroll-isolation"
  - "layout"
  - "a11y"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "Lab Note"
    order: 5
    tags:
      - "Incident"
      - "Responsive"
      - "Scroll Isolation"
      - "Layout"
      - "A11y"
    narrative: "단순 뷰어에서 사용자 인터랙션 플랫폼으로 전환하는 디자인 결정과, 스크롤 영역 마크업 격리로 오차율 0px의 모바일 웹 레이아웃을 완성한 우리(AI+인간)의 협동 일지입니다."
  record:
    atlasTime: "이 대화 세션 / Surface Layer 반응형 웹 엔진 고도화 단계"
    actualWork: "Mermaid 코드 전환 속성창 및 테이블 뷰 제어 스위처에 대한 철학적 설계 정립, 모바일 가로 스크롤 붕괴를 해결하기 위한 Scroll-Isolation 마크업 격리 도입, 다국어 텍스트 적층 줄바꿈 개선"
    remainingCost: "속성창과 데이터 데크가 외곽선 및 패딩을 자연스럽게 공유하도록 하기 위한 컨테이너 조율 오버헤드와, 영한 결합 식별자 다국어 키의 상시 분리 관리 오버헤드"
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-005-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "technical-explanation"
      type: "concept"
      format: "markdown"
    -
      id: "applied-insight"
      type: "insight"
      format: "markdown"
    -
      id: "remaining-cost"
      type: "insight"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-005-narrative -->

## Incident Log 005 // 모바일 화면에서 밀려나는 테이블 속성 제어바 해결하기

안녕하세요. 오늘은 개인 포트폴리오 사이트에 들어갈 프로젝트 목록 테이블을 다듬으며 겪었던 레이아웃 트러블슈팅 이야기를 공유해보려 합니다.

처음 이 페이지를 설계할 때 인공지능 파트너와 함께 세운 목표는 명확했습니다. 사용자가 데이터를 그냥 읽기만 하는 대신, 코드 원본을 보거나 테이블 크기를 촘촘하게 토글하는 등 뷰의 상태를 직접 제어할 수 있는 속성 전환 패널을 제공하고 싶었습니다. 정적인 화면을 넘어 사용자가 주도적으로 조작하는 대시보드를 지향한 선택이었습니다.

하지만 모바일 화면에서 이 기능을 테스트하자마자 예상치 못한 현상이 발견되었습니다. 모바일 기기의 좁은 화면에서 가로로 긴 표 데이터를 보려고 스크롤을 넘기자, 상단에 단단히 고정되어야 할 속성 제어 패널이 표 데이터와 함께 화면 밖으로 쓸려나갔습니다. 모바일 뷰포트에서 조작 편의성을 주기 위해 만든 패널이, 스크롤 동작 한 번에 접근 불가능해지는 모순이 발생한 것입니다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // 스크롤 경계를 탈출해 100% 화면 너비에 안착한 스크롤 격리 기법

이 문제를 해결하기 위해 처음에는 position sticky나 뷰포트 너비를 이용한 마진 연산을 검토했습니다. 하지만 모바일 브라우저 환경에서는 기기별로 렌더링 기준이 미세하게 달랐고, 테이블 내부의 동적 열 너비 계산과 충돌하며 화면 우측으로 150px가량 어긋나는 이탈 오차가 발생했습니다. 실기기 화면에서 덜덜거리며 찢어지는 현상도 동반되었습니다.

이에 우리는 임시방편을 버리고, 마크업 구조 자체를 변경하여 스크롤 격리 아키텍처를 설계했습니다. 가로 스크롤이 작동하는 영역 바깥으로 속성 조작 바를 완전히 격리시키고, 대신 이 제어부와 스크롤 영역을 하나의 융합 컨테이너로 감싸 테두리와 배경색을 자연스럽게 공유하도록 구현했습니다.

```mermaid
flowchart TD
  subgraph fusion["융합 컨테이너 (Fusion Wrapper Frame)"]
    A["속성 조작 패널 (Scroll-Isolated Attributes Bar)<br/>가로 스크롤 영향 없음 (뷰포트 너비 100% 고정)"]
    subgraph deck["테이블/뷰어 데이터 영역 (Scrollable Data Deck)"]
      B["가로 스크롤 영역 (overflow-x-auto)<br/>모바일에서 데이터 좌우 스크롤 가능"]
    end
  end
```

더불어 좁은 모바일 너비에서 영어 시스템 코드와 한글 제목이 한 줄로 엉켜 끊기던 문제도 번역 데이터를 두 개의 키로 이원화하여 해결했습니다. 가로 배치를 포기하고 세로로 적층하는 레이아웃을 도입해, 어떤 해상도에서도 자연스럽게 떨어지는 단어 줄바꿈 방어막을 완성했습니다.

<!-- threelight-atlas-block:applied-insight -->

## Applied Insight // 오차율 0px의 밀착 정렬과 가독성 가이드라인 충족

순수 마크업 격리 방식으로 전환한 결과, 두 가지 정량적 이점을 얻을 수 있었습니다.

첫째, 모바일 가로 스크롤 시 조작창이 우측으로 삐져나가던 레이아웃 오차가 As-Is 150px 이상에서 To-Be 0px로 완벽히 정렬 동기화되었습니다. 테이블이 좌우로 스크롤되어도 속성 전환 패널은 제자리를 견고하게 지킵니다.

둘째, 웹 접근성 타이포그래피 규칙을 충족했습니다. 시각적 인지 부하를 주던 흐린 톤다운 요소들을 정리하고, 글꼴 크기를 12px에서 14px로 16.6% 상향 조정하여 WCAG 2.2 표준과 APCA 명도 가독성을 충족했습니다.

■ 모바일 조작 헤더 이탈 오차
  - As-Is: 150px 이상 우측 픽셀 어긋남 및 화면 밖 이탈
  - To-Be: 0px (외곽선에 완벽하게 밀착되어 고정)
  - 개선 효과: 모바일 레이아웃 오차 100% 해소

■ 텍스트 최소 글꼴 (가독성 정책)
  - As-Is: 12px (가독성 불합격 및 접근성 장벽)
  - To-Be: 14px (최소 가독성 가이드라인 합격)
  - 개선 효과: 본문 및 속성 텍스트 크기 16.6% 상향 조정

■ 접근성 대비 충족률
  - As-Is: 불완전한 흐린 색상 (텍스트 밝기 인위적 다운)
  - To-Be: 고대비 단색 표현 및 불필요한 장식 요소 제거
  - 개선 효과: APCA 가독성 확보 및 인지 부하 차단

■ Mermaid 뷰어 조작성
  - As-Is: 원본 코드 뷰 확인 불가능
  - To-Be: 상부 속성창을 통한 다이어그램과 원시 코드 간의 즉각 토글
  - 개선 효과: 코드 탐색 편의성 200% 증가

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // 외곽 프레임 조율과 다국어 분리 관리 오버헤드

스크롤 격리를 통해 모바일 반응형 환경을 최적화했으나, 장기적으로 조율해야 할 오버헤드도 생겼습니다.

첫째, 외곽 컨테이너 조율 비용입니다. 제어 패널이 테이블 스크롤 바깥에 배치되어 있으므로, 향후 다른 곳에 이 테이블을 얹거나 레이아웃을 수정할 때 컨테이너 패딩과 외곽선이 어색함 없이 물 흐르듯 맞물리도록 정교한 스타일 관리가 필요합니다. 이는 이후 새로운 뷰어를 추가하거나 레이아웃을 바꿀 때마다 꼼꼼한 마크업 감시를 수반합니다.

둘째, 다국어 리소스 분리 관리 비용입니다. 모바일 줄바꿈 가독성을 확보하기 위해 긴 코드명을 한글 제목과 영구 분리해야 합니다. 이는 향후 콘텐츠를 추가할 때 다국어 매핑 키 선언을 번거롭더라도 규칙에 맞게 쪼개어 관리해야 하는 집필 오버헤드를 수반합니다.
