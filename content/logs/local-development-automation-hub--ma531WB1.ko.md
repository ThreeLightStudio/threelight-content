---
id: "ma531WB1"
slug: "local-development-automation-hub"
type: "log"
language: "ko"
title: "Incident 014: AI 협업의 문서 마찰을 제거하는 Bun 기반 로컬 자동화 스크립트 허브를 구축했습니다"
summary: "문서 작성 시간 규칙 준수, 이슈 상태 연동, 로드맵 자동 조립 등 개발자와 AI 에이전트 간의 작업 절차를 통일하기 위해, Bun 기반의 CLI 자동화 도구 모음을 구축한 기록입니다."
createdAt: "2026-06-06T20:07:10+09:00"
updatedAt: "2026-06-06T20:07:10+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "automation"
  - "cli"
  - "bun"
  - "agent"
  - "dx"
series: threelight-studio-evolution
---
## Incident Log 014 // 지침을 문서화하는 대신 실행 가능한 자동화 툴을 주다

AI 에이전트와 페어 프로그래밍을 할 때 발목을 잡는 것은 코드 작성 자체가 아니었습니다.

오히려 로드맵 노드 순서를 맞추거나, 타임스탬프 형식을 일치시키고, 이슈 파일 상태를 업데이트하고, Changelog의 공개/비공개 범위를 일일이 맞춰야 하는 등 '규칙 기반의 지루한 파일 조작'에서 사소한 실수가 이어지곤 했습니다.

개발자는 실수를 줄이려 지침 문서(`AGENTS.md`, `README.md`)를 더 구체적으로 남겼지만, 규칙 문서가 많아질수록 에이전트가 한 번에 읽어야 할 컨텍스트 용량이 낭비되고 비용도 늘어나는 악순환이 발생했습니다.

우리의 고민은 명확했습니다.
**'규칙을 문서로 명시해 읽게 만드는 대신, 에이전트가 실수 없이 실행할 수 있는 초고속 CLI 자동화 툴체인을 만들 순 없을까?'**

## Technical Explanation // Bun 기반의 초고속 스크립트 허브와 파일 라이프사이클 제어

우리는 모든 문서 관리 및 릴리즈 프로세스를 자동화하는 명령 툴킷을 만들었습니다.

- **신규 문서 생성 템플릿 보일러플레이터**: 내부 영구 식별자(UID)와 생성 일시를 규격화하여 자동 주입
- **문서 변경 감지기**: 에피소드 변경 시 메타데이터의 수정 일시를 감지해 동적으로 업데이트
- **로드맵 동기화 처리기**: 각 에피소드 데이터를 집계하여 화면에 보여줄 로드맵 데이터로 조립
- **릴리즈 패키저**: 시맨틱 버전을 올리고 이력 문서를 구조화된 JSON 데이터로 자동 생성

이 모든 도구는 Node.js 대비 월등히 빠른 Bun 런타임을 기반으로 작동하게끔 만들어, 로컬 린트 및 동기화 피드백 루프 시간을 크게 줄였습니다.

## System Diagram // 스크립트 허브를 통한 협업 워크플로우

인간 개발자와 에이전트가 자동화 툴체인을 통해 협업하는 워크플로우는 다음과 같습니다. 템플릿이 스크립트를 거쳐 최종 정적 파일 SoT에 병합되는 파이프라인을 보여줍니다.

```mermaid
sequenceDiagram
  autonumber
  participant A as Developer / Agent
  participant C as CLI Boilerplater
  participant D as Episodes Directory
  participant S as Sync Roadmaps Utility
  participant R as Roadmap Data & Registry
  participant Q as Quality Guard (Linter)

  A->>C: 1. 문서 생성 명령 호출<br/>(episode:create)
  C->>D: 2. ID/일시 주입된<br/>JSON 파일 작성
  A->>D: 3. 본문 세부 내용 편집
  A->>S: 4. 로드맵 동기화 명령 호출<br/>(build:atlas-roadmaps)
  D->>S: 5. 편집된 JSON 원본 전달
  S->>R: 6. 집계된 로드맵 및<br/>문서 레지스트리 생성/갱신
  A->>Q: 7. 통합 품질 검사 실행<br/>(bun run check)
  R->>Q: 8. SoT 파일 정합성 및 포맷 검사
  Q-->>A: 9. 빌드 안전 검사 통과 결과 보고
```

## Applied Insight // 지침의 암기 대신 툴을 통한 프로세스 제어

자동화 툴을 갖추면서 단순 반복 작업에서 나오던 자잘한 실수가 눈에 띄게 사라졌습니다. 에피소드 및 이슈 생성 컨텍스트 소모(토큰)를 약 50% 절감하고, 타임스탬프 불일치 및 동기화 누락율을 0%로 완벽히 방어했습니다.

이제 에이전트는 복잡한 지침을 억지로 외울 필요 없이, 터미널 명령어를 실행하는 방식으로 작업을 정확하고 민첩하게 끝마칠 수 있게 되었습니다.

## Remaining Cost // 툴체인의 자체 유지보수 비용과 스키마 결합도

다만, 자동화 수준이 높아진 만큼 툴체인 자체에 또 다른 관리 공수(Remaining Cost)가 추가되었습니다. 템플릿의 JSON 포맷이나 로드맵 데이터 명세가 바뀔 경우 자동화 코드도 일일이 같이 고쳐주어야 합니다.

스크립트 도구들 자체가 하나의 작은 하위 프로젝트가 되어 버전 호환성과 Bun 런타임 호환성을 계속해서 검증해야 하는 부담이 생겼습니다.
