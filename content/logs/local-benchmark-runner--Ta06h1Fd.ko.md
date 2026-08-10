---
id: "Ta06h1Fd"
slug: "local-benchmark-runner"
type: "log"
language: "ko"
title: "Incident 007: 버튼 하나 눌렀을 뿐인데 브라우저가 얼어버렸다? UI 프리징을 뚫어낸 Web Worker와 스켈레톤 도입기"
summary: "브라우저 메인 스레드 프리징을 차단하기 위해 HTML5 Web Worker와 인메모리 Blob 직렬화를 융합한 백그라운드 벤치마크 엔진 구축 여정, 그리고 사용자 체감 성능을 향상시키는 글래스모피즘 스켈레톤 로더 및 Playground CLI 래핑 최적화 과정을 상세히 분석합니다. (실제 실험실: [threelight-studio.com/lab/algorithm](https://threelight-studio.com/lab/algorithm))"
createdAt: "2026-06-01T07:00:00+09:00"
updatedAt: "2026-06-01T07:00:00+09:00"
status: "published"
date: "2026-06-01"
topics:
  - "incident"
  - "multi-threading"
  - "web-worker"
  - "skeleton-loader"
  - "telemetry"
  - "cli"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 4
    type: "Lab Note"
    order: 7
    tags:
      - "Incident"
      - "Multi-Threading"
      - "Web Worker"
      - "Skeleton Loader"
      - "Telemetry"
      - "CLI"
    narrative: "싱글 스레드 한계를 돌파해 60fps 인터랙티브 프레임을 고수한 백그라운드 컴퓨팅 설계와, Layout Shift 0px를 달성하고 Playground 협소 가로폭 CLI를 개편한 최적화 기록입니다."
  record:
    atlasTime: "이 대화 세션 / Core Runtime 비동기 병렬화 및 실측 계측판 고도화 단계"
    actualWork: "Web Worker 기반 비동기 백그라운드 실측 엔진 구축, fn.toString() 기반 런타임 Blob 직렬화 아키텍처 수립, 로딩 피드백을 극대화하는 Pulsing 스켈레톤 로더 추가, Playground CLI의 수직 가독성 향상 및 벤치마크 용어 정돈"
    remainingCost: "다각적인 실 브라우저 기기 환경 하에서 발생하는 실시간 계측 지연 및 성능 수치 왜곡 데이터를 추가 수집/보정해야 하는 비용, dynamic 스크립트 CSP 대응 비용, 빌드타임 타입 검증 부재"
    relatedLayers:
      - "logic"
      - "surface"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-007-narrative"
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
<!-- threelight-atlas-block:incident-007-narrative -->

## Incident Log 007 // 버튼 하나 눌렀을 뿐인데 브라우저가 얼어버렸다? UI 프리징을 뚫어낸 Web Worker와 스켈레톤 도입기

앞서 AI 에이전트를 위한 주소록과 유연한 3단계 설명 제어판을 정돈하고 나니, 마음속에 또 하나의 뜨거운 도전 정신이 솟구쳤습니다. 바로 '외부의 도움 없는 실시간 계측'이었습니다. Playground 링크를 타고 나가지 않더라도, 사용자가 이 페이지 안에서 벤치마크를 바로 돌릴 수는 없을까? 이 호기심 섞인 질문이 또 다른 격렬한 트러블슈팅의 시작이었습니다. 우리는 이 아이디어를 바로 서비스에 녹여내기로 했습니다.

하지만 실제 알고리즘 연산을 브라우저 메인 스레드에 그대로 얹어보니 치명적인 문제가 터졌습니다. JavaScript의 싱글 스레드 한계 때문에 60만 번이 넘는 비트 연산이나 대량의 큐 작업을 돌리는 순간 브라우저 전체가 일시적으로 굳어버렸습니다(UI Thread Lock). 스튜디오의 개성인 GNB 네온 애니메이션이 뚝뚝 끊겼고 스크롤마저 먹통이 되니, 공들여 만든 웹사이트의 완성도가 깎이는 기분이었습니다.

이 묵직한 프리징 문제를 우아하게 해결하고 부드러운 60fps 주사율을 완벽히 사수하기 위해, 우리는 백그라운드 스레드 도구인 `Web Worker`를 다이내믹하게 엮어보기로 결심했습니다. 아울러 연산이 도는 찰나의 시간 동안 사용자가 겪을 미묘한 시각적 공백은 스켈레톤 UI를 심어 영리하게 채우기로 했습니다.

우리가 빌딩한 백그라운드 실측 엔진과 반응형 대시보드는 [컴포넌트 연구실 및 알고리즘 실험실(threelight-studio.com/lab/algorithm)](https://threelight-studio.com/lab/algorithm)에서 바로 눌러서 테스트해 보실 수 있습니다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // fn.toString() 기반 런타임 Blob 융합과 체감 성능용 스켈레톤

이를 구현하기 위해 우리는 두 가지 핵심 아키텍처 결정을 내렸습니다.

첫 번째는 **Blob 객체를 이용한 런타임 Worker 직렬화**입니다. Vite 번들 파이프라인에서 정적 `.js` 스크립트를 별도 파일로 쪼개서 관리하는 전통적인 방식은 빌드 의존성이 너무 복잡해지고, 우리의 철칙인 '단일 소스 원칙(Single Source of Truth)'에 어긋났습니다. 그래서 우리는 `src/data/lab/algorithms.ts`에 정의된 baseline/candidate 함수 본문을 `fn.toString()` 기법으로 읽어 들여 실시간 문자열로 합친 뒤, `Blob`과 `createObjectURL`을 거쳐 즉석에서 인메모리 Web Worker로 승격시켰습니다. 외부 스크립트 파일 의존성 없이 코드 무결성을 깔끔하게 사수해 낸 비결입니다.

두 번째는 **체감 성능(Perceived Speed)을 높여주는 스켈레톤 로더** 설계입니다. 연산이 완료될 빈자리에 평범한 로딩 스피너만 덜렁 던져놓는 것은 정보의 단절을 가져오고 급격한 레이아웃 흔들림(Layout Shift)을 일으킵니다. 우리는 앞으로 렌더링될 데이터 표와 게이지 바의 구조를 그대로 본뜬 **Glassmorphism Skeleton UI**를 제작하고, 은은한 맥동 효과(`animate-pulse`)를 입혔습니다. 덕분에 사용자는 연산 결과를 기다리는 동안 시각적 안정감을 유지하게 됩니다.

```mermaid
flowchart LR
  subgraph ui["UI 스레드 (60fps 유지)"]
    U1["[Run Local] 버튼 클릭"]
    U2["스켈레톤 UI 즉시 노출<br/>Pulsing 애니메이션<br/>레이아웃 시프트 예방"]
    U3["실측 대시보드 렌더링"]
    U1 --> U2 --> U3
  end
  subgraph worker["Web Worker (백그라운드 스레드)"]
    W1["독립 격리 샌드박스<br/>60만 회 벤치마크 루프<br/>performance.now() 정밀 계산"]
    W2["결과 수집 (배율/시간)"]
    W1 --> W2
  end
  U1 -->|fn.toString() 전송| W1
  W2 -->|postMessage 수신| U3
```

여기에 추가로 외부 Playground의 좁은 콘솔 창에서 레이아웃이 터져버리던 `console.table`을 세로 불릿형 표기법과 자동 줄바꿈 포맷터(`wrapText`)로 전환해 Playground 가독성 장벽도 함께 해결했고, 비즈니스 냄새가 났던 '산식(formula)'이라는 기표는 랩에 완벽하게 어울리는 '성능 비교(performance comparison)'로 쌍방 순화해 주었습니다.

<!-- threelight-atlas-block:applied-insight -->

## Applied Insight // 60fps 무결점 사수와 Perceived Speed 극대화의 기대 효과

비동기 워커 격리와 스켈레톤 설계를 절묘하게 엮어내면서, 우리는 60fps 프레임 고수와 더불어 다음과 같은 시각적 **기대 효과**를 정조준하고 있습니다.

첫째, **연산 도중의 화면 버벅임 해소**입니다. 백그라운드 Worker로 계산을 격리시켜 실측 도중에도 UI 애니메이션이 **최적 60fps** 상태를 고정할 수 있습니다.

둘째, **시각적 레이아웃 흔들림(Layout Shift) 예방**입니다. 0px 레이아웃 흔들림과 스켈레톤의 부드러운 맥동 효과를 통해 사용자 체감 반응 속도를 극대화하고자 합니다.

■ 벤치마크 수행 중 렌더링 프레임율
  - As-Is: 12~20fps (메인 스레드 연산 차단으로 화면이 일시적으로 뚝뚝 끊김)
  - To-Be (기대 목표): 60fps 고정 (독립 워커 연산으로 애니메이션 끊김 전혀 없음, 300% 안정성 상향)
  - 개선 효과: UI 인터랙션 체감 감도 극대화

■ 벤치마크 시작 시 레이아웃 튕김 (Layout Shift)
  - As-Is: 결과가 노출될 때 단락들이 갑작스레 아래로 밀리는 흔들림 발생
  - To-Be (기대 목표): 0px (스켈레톤 컨테이너 크기 안으로 게이지가 부드럽게 스며듦, 100% 절감)
  - 개선 효과: 쾌적한 0-Shift 레이아웃 확보

■ 플레이그라운드 가로 CLI 잘림
  - As-Is: 가로 40자 이하 모바일/웹 윈도우 환경에서 콘솔 표 붕괴
  - To-Be (실제 반영): 수직 불릿 스크립트 포맷팅 적용으로 100% 안정적 텍스트 가시성 보장
  - 개선 효과: Playground CLI 뷰 가시성 대폭 보강

■ 시간 비교 벤치마크 번역 톤앤매너
  - As-Is: '산식' / 'formula' (엔지니어링 랩 맥락에 다소 생경한 회계 용어)
  - To-Be (실제 반영): '성능 비교' / 'performance comparison' (기술 벤치마크 정합 톤 구축)
  - 개선 효과: 기술 아카이브의 용어 일관성 완성

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // 런타임 기기별 계측 오차 데이터 수집 부담 및 dynamic 스크립트 CSP 대응 비용

인메모리 Worker 융합 아키텍처는 매끄러운 런타임 성능의 기반을 마련해 주었으나, 동시에 장기적으로 관리해야 할 비용이 큽니다.

첫째, **브라우저/환경별 벤치마크 오차 데이터의 수집 및 보정 비용**입니다. 현재는 초기 구축 단계로서 저사양 모바일 기기, 특정 브라우저 엔진(사파리, 모바일 웹뷰 등), OS의 전원 관리 상태에 따른 계측 오차와 연산 지연 피드백 데이터가 많이 부족합니다. 이와 같이 다각적인 현장 런타임 환경에서 벤치마크 성능 수치가 왜곡되거나 요동치는 현상을 모니터링하고, 이를 보정하기 위한 보정 통계 모델 데이터를 지속적으로 확보해 나가는 데이터 수집 오버헤드가 추가적으로 요구됩니다.

둘째, **빌드 타임 타입 검증의 부재**입니다. TypeScript 원본 함수 본문을 문자열로 직렬화하여 dynamic Blob으로 주입하기 때문에, Worker 내부의 컴파일 에러나 호환성 문제를 static build (`tsc`) 단계에서 사전에 걸러낼 수 없습니다.

셋째, **콘텐츠 보안 정책(CSP)과의 마찰**입니다. 특정 브라우저 보안 환경에서 Blob URL(`blob:`) 형태로 Worker를 동적 생성할 때 인라인 스크립트 차단 규칙과 예기치 못한 CSP 충돌이 발생할 수 있어, 호스팅 헤더 설정을 상시 모니터링해야 하는 조율 비용이 따릅니다.
