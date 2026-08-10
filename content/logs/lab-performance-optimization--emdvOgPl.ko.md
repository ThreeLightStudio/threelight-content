---
id: "emdvOgPl"
slug: "lab-performance-optimization"
type: "log"
language: "ko"
title: "Incident 008: 직접 만든 도구 사용해보기(Dog food Eating), 자체 구축 알고리즘 아카이브를 통한 스튜디오 구현체 상황 검증기"
summary: "스튜디오 아카이브 화면에서 발생하던 불필요한 재연산 문제를 useMemo 캐싱으로 간단히 해결한 개발 일지입니다. 성능 측정 도구로 실제 렌더링 비용을 진단하고, 오버엔지니어링 없이 useMemo 하나만으로 다국어 전환 시 발생하는 중복 연산을 걷어낸 과정을 기록했습니다. [알고리즘 아카이브 방문해보기](https://threelight-studio.com/lab/algorithm)"
createdAt: "2026-06-03T08:00:00+09:00"
updatedAt: "2026-06-03T08:00:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "memoization"
  - "performance"
  - "telemetry"
  - "diagnostics"
  - "optimization"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 8
    tags:
      - "Incident"
      - "Memoization"
      - "Performance"
      - "Telemetry"
      - "Diagnostics"
      - "Optimization"
    narrative: "직접 구축한 알고리즘 아카이브 진단 절차를 아틀라스 본체에 거꾸로 적용해 불필요한 연산을 제거하고, 오버엔지니어링 경계를 설정하여 단순하지만 강력한 useMemo를 이식한 튜닝 기록입니다."
  record:
    atlasTime: "알고리즘 랩 실측 피드백 반영 및 useMemo를 이용한 예방적 최적화 단계"
    actualWork: "Atlas.tsx의 메타데이터 가공 로직을 useMemo로 통합하여 최적화하고, 성능 및 메모리 실측 데이터를 분석하여 최적의 대안(오버엔지니어링 방지)을 도출했습니다. 이후 측정용 임시 코드를 정리하고 추천 알고리즘 UX 개선을 위한 백로그 이슈(ISSUE-019)를 등록했습니다."
    remainingCost: "향후 아카이브 노드가 모든 카테고리로 늘어났을 때 첫 렌더링에 몰릴 초기 연산 비용과, Web Worker 기반 태스크 큐로 전환할 시점을 자동으로 판단하는 임계값 기준을 마련하는 일"
    relatedLayers:
      - "surface"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "lab-performance-optimization-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "lab-performance-optimization-tech"
      type: "concept"
      format: "markdown"
    -
      id: "lab-performance-optimization-insight"
      type: "insight"
      format: "markdown"
    -
      id: "lab-performance-optimization-cost"
      type: "insight"
      format: "markdown"
---
<!-- threelight-atlas-block:lab-performance-optimization-narrative -->

## Incident Log 008 // 직접 만든 도구 사용해보기(Dog food Eating), 자체 구축 알고리즘 아카이브를 통한 스튜디오 구현체 상황 검증기

우리가 만든 [알고리즘 아카이브(/lab/algorithm)](https://threelight-studio.com/lab/algorithm)를 다른 사람들에게 추천해주기 전에, 정작 우리 제품(스튜디오 본체)에 직접 적용했을 때 제대로 성능이 개선되는지부터 검증해보고 싶었습니다. (스튜디오에 알고리즘 아카이브를 처음 만들게 된 상세한 이유는 [알고리즘 실험실 구축 일지](https://threelight-studio.com/atlas/frontend-systems/algorithm-lab-init-Rn252lwj)에서 볼 수 있습니다.) '남의 프로젝트를 돕기 전에 우리부터 직접 써보고 제대로 작동하는지 확인하자'는 생각으로 우리 코드의 성능을 먼저 살펴보기 시작했습니다.

개선할 지점은 생각보다 가까운 곳에 있었습니다. 로드맵 리스트를 보여주는 [시스템 아카이브(Atlas)](https://threelight-studio.com/atlas) 화면이었는데, 화면 하단의 태그 클라우드와 분류 통계(태그 빈도, 분류 타입 등)를 만드는 가공 로직이 컴포넌트 렌더 함수 최상단에 그대로 들어있었습니다.

이 때문에 사용자가 다국어 설정을 바꿀 때마다 매번 전체 노드를 새로 순회하고 정렬하는 연산이 실행되고 있었습니다. 지금은 노드가 7개뿐이라 티가 나지 않지만, 데이터가 쌓일수록 메인 스레드에 부담이 될 것이 분명했습니다. 랩의 알고리즘 진단 흐름을 우리 본체 코드에 직접 적용해 최적화해보기로 했습니다.

<!-- threelight-atlas-block:lab-performance-optimization-tech -->

## Technical Explanation // useMemo를 이용한 통합 캐싱과 오버엔지니어링 기준점

우선 정확한 현상을 파악하기 위해 실측 데이터를 모았습니다. 렌더링 함수 내부에 `performance.now()`와 `performance.memory` API를 사용해 임시 측정 코드를 넣고, 실제 연산 시간과 메모리 사용량을 확인했습니다.

처음에는 랩에 등록되어 있는 `worker-task-queue`(웹 워커)나 `virtual-windowing`(가상화) 같은 무거운 솔루션들을 도입해야 하는지 고민했습니다. 하지만 에이전트가 데이터 규모(노드 7개)와 실측 성능을 짚어내며, 이 시점의 웹 워커 도입은 명백한 **오버엔지니어링**이라는 의견을 제시했습니다. 소량의 데이터를 위해 통신 오버헤드를 지불하거나 화면 렌더링에 복잡한 가상 스크롤 영역 계산을 얹는 것은 득보다 실이 크기 때문입니다.

그 대신 에이전트는 복잡한 설계 대신, 여러 갈래로 쪼개져 있던 가공 연산을 단일 `useMemo`로 묶어 `allRecords`가 바뀔 때만 연산이 동작하게 하는 효율적인 대안을 제안했습니다. 데이터가 변경되지 않았다면 다국어 언어를 전환하더라도 무거운 계산 과정을 완전히 생략하고, 캐시해 둔 이전 결과를 즉시 리턴하여 불필요한 연산 낭비를 막는 방식입니다.

```mermaid
flowchart TD
  subgraph asis["AS-IS: Un-memoized Render Flow"]
    A1["Language Switch (ko/en)"]
    A2["Trigger Component Render"]
    A3["Calculate metadata counts<br/>O(N) array traverse & sort"]
    A4["Update DOM & Render View"]
    A1 --> A2 --> A3 --> A4
  end
  subgraph tobe["TO-BE: Memoized Render Flow"]
    B1["Language Switch (ko/en)"]
    B2["Trigger Component Render"]
    B3{"Is `allRecords` changed?"}
    B4["Cache Return (Skip Calc)"]
    B5["Recalculate (0.1000ms)"]
    B6["Update DOM & Render View"]
    B1 --> B2 --> B3
    B3 -->|NO| B4 --> B6
    B3 -->|YES| B5 --> B6
  end
```

이 작업을 진행하면서 AI 에이전트가 최적화 대안을 제안할 때 갖춰야 할 UX 측면의 개선점들도 여럿 발견했습니다. 첫째, 에이전트 환경에서 로컬 측정을 위한 셋업이 필요한지 먼저 물어보는 단계가 필요합니다. 둘째, 복잡한 알고리즘을 제안하기 전에 먼저 실측치부터 재보며 오버엔지니어링 여부를 짚고 넘어가야 합니다. 셋째, 질문 과정이 늘어지지 않도록 에이전트가 상황을 먼저 진단하는 '자체 분석' 옵션이 주어지면 좋겠습니다. 마지막으로 알고리즘 상세 페이지에 코드 스니펫과 프롬프트 가이드가 포함되어 있다는 점을 사용자에게 확실히 인지시켜야 합니다. 이 고민들은 모두 정리해 개선 과제(ISSUE-019) 이슈 카드로 등록했습니다.

<!-- threelight-atlas-block:lab-performance-optimization-insight -->

## Applied Insight // 불필요한 연산의 완전 차단과 실측 데이터 비교

최적화를 마친 뒤 측정한 결과는 확실했습니다. (측정이 끝난 뒤 검증용 로깅 및 계측 코드는 모두 깨끗이 정리했습니다.)

■ 다국어 언어 전환 시 연산 횟수
  - As-Is (최적화 전): 다국어 전환 등으로 화면이 다시 그려질 때마다 루프와 정렬 연산이 매번 중복 실행됨 (`0.0ms ~ 0.2ms` 소요).
  - To-Be (최적화 후): 첫 진입 시 딱 한 번만 연산하고 (`0.1000ms` 소요), 이후 다국어 전환 시에는 **추가 연산 0회 (연산 비용 100% 절감)**.
  - 결과: 불필요하게 반복되던 CPU 연산과 메모리 낭비를 깔끔하게 방지했습니다.

■ 에이전트의 오버엔지니어링 제어와 합리적인 대안 도출
  - As-Is: 문제 발견 시 데이터 규모에 대한 정밀한 고려 없이 랩의 복잡한 알고리즘을 무조건 제안하기 쉬웠음.
  - To-Be (이번 최적화): 에이전트 스스로 실측치 분석을 통해 오버엔지니어링을 차단하고, `useMemo` 캐싱이라는 가장 적합하고 가벼운 대안을 제시하여 반영.
  - 결과: 에이전트와 인간 개발자가 협업하며 성능 데이터를 기준으로 오버엔지니어링 없이 최선의 해결책을 찾아가는 과정을 검증했습니다.

<!-- threelight-atlas-block:lab-performance-optimization-cost -->

## Remaining Cost // ISSUE-019를 통한 알고리즘 추천 UX 및 프롬프트 고도화

이번 경험을 통해 에이전트가 성능 최적화 알고리즘을 한층 정교하게 추천할 수 있도록 프롬프트와 알고리즘 실험실 UX를 고도화하는 과제가 남았습니다.

첫째, 에이전트 환경일 때 성능 측정을 위한 개발 셋업이 필요한지 사전에 질문하는 **안내 가이드**를 보완해야 합니다.

둘째, 실측치 분석을 통해 **오버엔지니어링 여부**를 스스로 판단하고, 추천 알고리즘 도입이 필요한 최적의 데이터 임계점(예: 노드 500개 돌파 시 등)을 함께 알려주도록 가이드라인을 세팅해야 합니다.

셋째, 에이전트와의 협업 대화가 불필요하게 겉돌지 않도록 **'자체 분석을 통한 의사결정'** 선택지를 제공하고, 상세 페이지 링크 방문 시 실제 코드와 프롬프트 가이드가 내장되어 있음을 직관적으로 노출해야 합니다.

우리는 이 분석 내용을 바탕으로 [ISSUE-019 이슈 카드](https://threelight-studio.com/docs/issues/ISSUE-019-algorithm-recommendation-ux-improvement.md)를 등록하였으며, 추후 이 백로그를 해결하여 최적화 추천 엔진의 품질을 한 단계 끌어올릴 예정입니다.

2026-06-03에 ISSUE-019 구현 완료를 통해 이 Remaining Cost를 해소했습니다. 추천 프롬프트는 로컬 측정 셋업 확인, AS-IS 실측 기반 오버엔지니어링 판별, 도입 임계점 안내, 자체 판단 선택지를 포함하게 되었고, 알고리즘 링크는 구현 코드 및 에이전트 적용 프롬프트 뷰어임을 명확히 노출하도록 반영되었습니다.
