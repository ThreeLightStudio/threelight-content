---
id: "KKJhB3sc"
slug: "web-accessibility"
type: "log"
language: "ko"
title: "Incident 003: 모든 방문자에게 가독성을 보장하는 법, WCAG 국제 표준 웹 텍스트 정책 적용기"
summary: "Notion 스타일의 미니멀 UI 디자인을 훼손하지 않으면서 저시력 독자를 포함한 보편 가독성을 획득하기 위해 WCAG 2.2 및 APCA 표준을 리서치하고, rem 단위 기반 반응형 리플로우와 최적 색상 대비를 구축한 타이포그래피 최적화 과정을 다룹니다."
createdAt: "2026-05-28T03:00:00+09:00"
updatedAt: "2026-05-28T03:00:00+09:00"
status: "published"
date: "2026-05-28"
topics:
  - "incident"
  - "accessibility"
  - "typography"
  - "reflow"
  - "tailwind"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 3
    tags:
      - "Incident"
      - "Accessibility"
      - "Typography"
      - "Reflow"
      - "Tailwind"
    narrative: "단순한 Notion 스타일 복사가 불러온 가독성 장벽을 해소하고, 200% 기기 확대에서도 탄력적으로 대처하는 정밀한 타이포그래피 스케일을 설계한 이야기입니다."
  record:
    atlasTime: "Studio System 초기 기록 / 가독성 최적화 단계"
    actualWork: "웹 접근성 리서치를 바탕으로 Tailwind CSS 폰트 스케일 및 색상 대비 재조율, rem 기반 탄력적 레이아웃 리플로우 적용"
    remainingCost: "디자인적 감성과 높은 명도 대비(Contrast AA) 사이의 지속적 검증 조율 비용 및 WCAG 2.2 물리 장어선과 미래 APCA 표준 사이의 과도기적 이중 검사 비용"
    relatedLayers:
      - "surface"
      - "display"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Accessibility Research Initiative"
  blocks:
    -
      id: "incident-003-narrative"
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
<!-- threelight-atlas-block:incident-003-narrative -->

## Incident Log 003 // Notion 스타일을 그대로 적용하는 대신 국제 표준 정책을 적용하는 이유

처음에는 개발 및 텍스트 스타일에 소모되는 리소스를 최소화하기 위해 Notion의 미니멀한 UI 스타일을 그대로 채택하려고 했다. Notion 특유의 넓은 여백과 연한 회색 글씨는 최소한의 작업으로도 깔끔하고 차분한 인상을 주었기 때문에, 초기에 디자인 고도화 비용을 아끼는 데 적합해 보였다.

하지만 실제 웹상에서 렌더링된 화면을 확인하면서 명확한 한계에 부딪혔다. 저시력 사용자나 햇빛이 강한 야외에서 모바일 기기로 탐색할 때 연회색 글씨는 가독성을 심각하게 떨어뜨렸다. 단순히 리소스를 아끼기 위해 채택한 스타일이 일부 방문자에게는 정보에 접근할 수 없게 만드는 '가독성 차단막'이 되었던 것이다.

우리는 포트폴리오 사이트가 미학적 완성도를 유지하면서도, 방문하는 모든 사람에게 정보의 가독성을 동일하게 보장해야 한다고 생각했다. 이에 따라 단순히 특정 스타일을 복사하는 기존 방식을 폐지하고, 정량적으로 입증된 글로벌 표준인 WCAG 2.2와 차세대 인지 명도 가이드라인인 APCA를 바탕으로 텍스트 접근성을 최적화하는 의사결정을 내렸다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // 상대 단위 기반의 리플로우(Reflow)와 명도 대비 방어선 구축

우리는 보편적 가독성을 확보하기 위해 세 가지 핵심 기술적 방어선을 구축했다.

첫째, 상대 단위(rem) 기반 타이포그래피와 브라우저 스케일링 보장이다. 절대 단위인 `px` 대신 상대 단위인 `rem`을 전면 채택했다. 이는 브라우저의 글꼴 크기 변경 설정을 존중하며, 사용자가 시스템을 200%까지 확대하더라도 정보 유실이나 화면 잘림 없이 구조가 유연하게 리플로우(Reflow)될 수 있는 탄력적인 기반을 제공한다. 본문의 행간(line-height) 역시 단순 픽셀이 아닌 `1.5 ~ 1.6` 비율을 부여하여 글자 확대 시에도 충분한 시각적 마진을 유지하도록 했다.

둘째, 정량적 색상 대비(Contrast Ratio)의 통제다. 기존 Notion 디자인 톤의 연회색 유틸리티들은 명도 대비가 `2.5:1`에 불과해 표준 이하 수준이었다. 우리는 WCAG 2.2 AA 성공 기준(일반 텍스트 `4.5:1`, 큰 텍스트 `3:1`)을 만족시키기 위해, 전용 색상 세트(`text-on-surface-variant` 등)의 휘도 대비를 정밀 계산하여 최저 `#737373` 이상을 유지하도록 Tailwind CSS 테마 색상을 전면 재구성했다.

셋째, 차세대 APCA(Advanced Perceptual Contrast Algorithm) 개념의 오프라인 선반영이다. 런타임(JavaScript) 상에서 복잡한 APCA 알고리즘을 실시간 연산하는 동적 코드를 작성하는 대신, 디자인 설계 시점에 APCA 가이드를 바탕으로 폰트 크기 및 두께별 최적 대비값을 사전에 연산(Pre-calculated)하여 테마 토큰으로 구축했다. 작고 얇은 텍스트(xs, sm)에는 더 어두운 톤의 고대비 색상을 강제하거나 두께를 보완하고, 크고 굵은 헤더 영역에서는 연한 회색 톤을 허용하는 유연한 가독성 스케일을 정적으로 매핑함으로써 실시간 계산 오버헤드 없이 보편적 가독성을 확보했다.

```mermaid
flowchart TD
  A["APCA Perceptual Contrast 동적 매핑"]
  A --> B["작고 얇은 텍스트<br/>12px ~ 14px / Regular<br/>인지 대비 요구치 상승"]
  A --> C["크고 굵은 텍스트<br/>24px + / Bold<br/>인지 대비 요구치 하락"]
  B --> D["색상 고대비 보정 강제<br/>최소 명도비: #737373 (4.5:1)"]
  C --> E["연한 그레이(Muted) 허용<br/>최소 명도비: #9B9B9B (3:1)"]
```

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // 가독성 규격 준수로 인한 디자인 제약과 검증 비용

이 리서치와 적용은 가독성의 최저 한계선을 든든히 지켰지만, 동시에 극복해야 할 비용도 남겼다.

첫째, 디자인 자유도의 감소다. 저대비 톤이 주는 극도의 미니멀 감성을 고수하고 싶은 예술적 의도와, 높은 명도 대비를 강제하는 가이드라인은 본질적으로 충돌한다. 우리는 APCA의 인지 명도 모델을 바탕으로 크기별 두께 스케일을 오프라인에서 매칭해 절충안을 구현했지만, 향후 새로운 디자인 요소를 확장할 때마다 가독성 검증 테스트를 거쳐야 하는 관리 부담이 따른다.

둘째, 초점 표시(Focus Appearance)의 일관성 유지다. 키보드 접근성 사용자를 위해 브라우저 기본 아웃라인(`focus:outline-none`)을 해제하고 커스텀 포커스 링 스타일(`focus-visible:ring-2`)을 직접 세팅했다. 하지만 스튜디오 내부의 서드파티 라이브러리나 캔버스, SVG 등 벡터 노드로 진입할 때 일관된 키보드 포커스 경로를 제공하고 검사하기 위한 테스트 비용이 지속적으로 증가한다.

셋째, APCA 알고리즘 표준의 완성 대기다. 현재 APCA는 WCAG 3.0 Draft에 수록된 미래 표준이다. 브라우저의 공식 Lighthouse나 Axe DevTools 등의 평가 엔진은 여전히 기존 WCAG 2.x의 단순 수식적 4.5:1 대비 비율을 기준으로 Pass/Fail을 감시한다. 이에 따라 과도기 동안 기존의 WCAG 2.2 AA 하드웨어 방어선과 미래의 APCA 동적 설계를 이중으로 비교 검증하며 개발을 이어가야 하는 과도기적 비용이 따른다.
