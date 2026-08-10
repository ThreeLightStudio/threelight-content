---
id: "hDrm6tK2"
slug: "headroom-token-budget"
type: "log"
language: "ko"
title: "Incident 010: Headroom 적용 후 토큰 예산이 얼마나 줄었는지, 그리고 Serena는 무엇을 맡는지 정리했습니다"
summary: "긴 로그와 파일 출력이 에이전트의 컨텍스트 예산을 빠르게 태우는 문제를 겪고, Headroom과 Serena를 함께 적용해 읽는 양과 읽는 위치를 나누어 관리한 기록입니다."
createdAt: "2026-06-03T10:00:00+09:00"
updatedAt: "2026-06-06T17:30:05+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "agent-workflow"
  - "token-budget"
  - "headroom"
  - "serena"
  - "context-engineering"
series: "threelight-studio-evolution"
atlas:
  territory: "ai-agent-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 1
    tags:
      - "Incident"
      - "Agent Workflow"
      - "Token Budget"
      - "Headroom"
      - "Serena"
      - "Context Engineering"
    narrative: "에이전트가 읽는 로그, diff, JSON 문서가 컨텍스트 예산을 빠르게 태우는 문제를 Headroom 압축층과 Serena의 의미 기반 코드 탐색으로 나누어 다룬 운영 기록입니다."
  record:
    atlasTime: "에이전트 작업 환경의 컨텍스트 예산을 실제 운영 지표로 보기 시작한 시점"
    actualWork: "Headroom 통계로 제거 토큰 수와 압축 요청 수를 확인하고, Serena를 코드 탐색 레이어로 정리한 뒤 ISSUE-023에서 7개 작업 세션의 누적 관측치를 Atlas에 반영함"
    remainingCost: "측정 캠페인은 종료됐고 누적 관측 요약은 본문 Measurement Closeout 블록에 남김. 큰 작업 전후 headroom_stats 확인 습관은 유지하되, 별도 이슈 없이 필요할 때만 기록함"
    relatedLayers:
      - "observation"
      - "surface"
      - "core"
  relatedDocuments:
    - "Rn252lwj"
    - "emdvOgPl"
    - "0XPAj4Bh"
  appliedProjectLabels:
    - "Agent Workflow"
    - "Headroom"
    - "Serena"
    - "Token Budget"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "headroom-token-budget-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "headroom-token-budget-why"
      type: "concept"
      format: "markdown"
    -
      id: "headroom-token-budget-serena"
      type: "insight"
      format: "markdown"
    -
      id: "headroom-token-budget-cost"
      type: "note"
      format: "markdown"
    -
      id: "headroom-token-budget-measurement"
      type: "insight"
      format: "markdown"
---
<!-- threelight-atlas-block:headroom-token-budget-narrative -->

## Incident Log 010 // 작업하다 보니 컨텍스트 창도 예산처럼 관리해야 했습니다

처음에는 단순한 문서 추가 작업처럼 보였습니다. Atlas 글 하나를 더 붙이고, 기존 roadmap에 연결하고, `bun run check`만 통과시키면 끝날 것 같았습니다.

그런데 작업이 길어질수록 에이전트가 읽는 재료가 빠르게 늘었습니다. `_docs/world/README.md`, Atlas JSON, roadmap, document registry, build output, Vite warning, 그리고 긴 검색 결과까지 한 세션 안으로 들어왔습니다. 사람에게는 "잠깐 확인한 로그"지만, LLM에게는 전부 컨텍스트 토큰입니다.

그래서 이번 사건의 질문은 이쪽으로 바뀌었습니다.

**에이전트가 더 많이 읽게 만들 것인가, 아니면 필요한 정보를 더 작고 정확하게 읽게 만들 것인가?**

이번에 적용한 도구는 [chopratejas/headroom](https://github.com/chopratejas/headroom)입니다. Headroom은 tool output, log, file, RAG chunk, conversation history가 LLM에 들어가기 전에 압축되도록 돕는 컨텍스트 압축층입니다. 공식 README는 실제 에이전트 워크로드에서 47%에서 92% 수준의 savings 예시를 보여주고, 프로젝트 설명에서는 60-95% fewer tokens를 목표 범위로 설명합니다.

현재 이 작업 세션에서 근거로 삼을 수 있는 관측치는 비용 환산이 아니라 토큰 단위 통계입니다.

- 압축된 요청: 66회
- 제거된 토큰: 134,234 tokens
- 평균 압축률: 7.3%
- 최고 압축률: 100.0% (930 -> 0 tokens)
- 관측 범위: Headroom session stats의 token mode 출력

Headroom 통계에는 비용 추정치도 함께 표시되지만, 그 값은 어떤 모델 가격표와 환율, 캐시 과금 기준을 적용했는지 이 기록만으로 검증하기 어렵습니다. 그래서 Atlas에는 비용 절감 주장을 남기지 않고, Headroom이 직접 보고한 토큰 관측치만 기준선으로 남깁니다.

<!-- threelight-atlas-block:headroom-token-budget-why -->

## Technical Explanation // Headroom은 출력의 부피를 줄입니다

Headroom을 적용한 이유는 단순히 결제 금액을 줄이기 위해서가 아닙니다. 더 큰 이유는 작업 기억을 덜 어지럽히기 위해서입니다.

Atlas 작업에서는 한 번의 확인 명령이 수천 줄짜리 데이터 구조를 가져올 수 있습니다. `roadmaps.ts`처럼 반복되는 노드 배열, JSON 문서의 긴 본문, build output처럼 핵심은 몇 줄인데 주변 정보가 많은 출력이 대표적입니다.

Headroom의 역할은 이 출력들을 먼저 작게 접어 보여주는 것입니다.

```text
As-Is
큰 파일/로그/검색 결과 -> 거의 그대로 컨텍스트에 들어감 -> 중요한 신호가 주변 노이즈와 섞임

To-Be
큰 파일/로그/검색 결과 -> 압축된 요약으로 먼저 전달 -> 필요할 때 원본을 다시 조회
```

핵심은 원본을 버리는 것이 아닙니다. 먼저 작게 보고, 필요할 때 되돌아가는 경로를 남기는 것입니다. 그래서 Headroom은 판단을 대신하는 도구가 아니라, 탐색 비용을 낮추는 운영 장치에 가깝습니다.

<!-- threelight-atlas-block:headroom-token-budget-serena -->

## Applied Insight // Serena는 읽을 위치를 줄입니다

Serena는 Headroom과 같은 문제를 다른 방향에서 줄입니다. Headroom이 이미 나온 출력의 토큰 부피를 줄인다면, Serena는 애초에 어느 코드를 읽어야 하는지 더 정확히 찾게 해줍니다.

예를 들어 파일 전체를 열기 전에 symbol overview로 구조를 보고, declaration lookup으로 실제 정의 위치를 찾고, references로 영향 범위를 확인할 수 있습니다. 그러면 에이전트는 "모든 파일을 펼쳐서 감으로 찾기" 대신 "의미 단위로 좁힌 뒤 읽기"를 할 수 있습니다.

이번 작업 기준으로 역할을 나누면 이렇습니다.

- RTK: shell output을 실패/요약 중심으로 줄인다.
- Headroom: 큰 출력이 LLM에 들어가기 전 토큰 부피를 줄인다.
- Serena: 필요한 코드 위치를 symbol 단위로 좁힌다.

즉, Headroom은 책상 위에 올라온 종이를 접어 주고, Serena는 어느 서랍을 열어야 하는지 알려줍니다. 이 둘을 같이 쓰면 에이전트 작업은 더 느슨해지는 것이 아니라 더 작은 단위로 정확하게 움직입니다.

<!-- threelight-atlas-block:headroom-token-budget-cost -->

## Remaining Cost // 절감률은 한 번 보고 끝낼 수 없습니다

첫 기준선(66회 / 134,234 tokens / 7.3% avg)은 Incident 010 작성 직후 한 세션 관측치였습니다. ISSUE-023에서는 큰 작업마다 `headroom_stats`를 남겨 표본을 모았고, 그 결과는 아래 Measurement Closeout 블록에 종합했습니다.

캠페인을 마치며 정리한 운영 규칙은 다음과 같습니다.

- 큰 리팩터링·긴 로그 분석·문서 대량 수정 전후에는 `headroom_stats`를 확인한다.
- 비용 추정은 모델 가격표와 과금 기준이 명확할 때만 기록한다.
- 기본 기록은 압축 요청 수, 제거 토큰 수, 평균 압축률, 최고 압축률, 짧은 작업 메모로 둔다.
- Serena로 읽을 위치를 먼저 좁히고, Headroom으로 출력 부피를 줄인다.
- Atlas 기록에는 공식 벤치마크와 세션 관측치를 분리해서 적는다.

별도 측정 이슈는 닫았지만, 컨텍스트 예산은 성능 예산처럼 필요할 때 다시 기록하고 비교하는 습관은 유지합니다.

<!-- threelight-atlas-block:headroom-token-budget-measurement -->

## Measurement Closeout // ISSUE-023 누적 관측 요약

ISSUE-023에서 2026-06-03 하루 동안 7개 작업 세션의 Headroom token-mode 관측치를 남겼습니다. 각 행은 해당 작업이 끝난 시점의 세션 스냅샷이며, 단순 합산이 아닙니다.

| Work | Compressed Requests | Tokens Removed | Avg Compression | Best Compression |
| --- | ---: | ---: | ---: | ---: |
| Incident 010 작성 직후 기준선 | 66 | 134,234 | 7.3% | 100.0% |
| ISSUE-023 생성 및 AGENTS 임시 지침 추가 전 세션 | 120 | 197,259 | 4.8% | 100.0% |
| Util 중복 분석 코드베이스 탐색 | 182 | 355,781 | 10.1% | 100.0% |
| ISSUE-035 Markdown renderer 통합 | 327 | 680,634 | 7.1% | 100.0% |
| ISSUE-038 README & boilerplate script | 29 | 1,700 | 51.3% | 99.6% |
| ISSUE-031 benchmark registry 단일화 | 565 | 1,610,679 | 5.9% | 100.0% |
| ISSUE-026/037 sequential extraction wave | 805 | 1,910,539 | 4.5% | 100.0% |

읽을 수 있는 패턴은 다음과 같습니다.

- **As-Is (기준선):** 첫 Atlas 작성 세션에서 66회 압축, 134,234 tokens 제거, 평균 7.3%.
- **To-Be (최대 누적 스냅샷):** 대규모 추출·리팩터링 파도 이후 805회 압축, 1,910,539 tokens 제거, 평균 4.5%.
- **개선 해석:** 절대 제거 토큰은 큰 코드베이스 작업에서 크게 늘지만, 평균 압축률은 4.5%–10.1%대에 머무는 경우가 많았습니다. 반면 README·보일러플레이트 같은 작은 문서 작업(ISSUE-038)은 51.3% avg까지 올라가, 작업 유형에 따라 효과 편차가 큽니다.
- **비용 환산:** 모든 행에서 비용 추정치는 기록에서 제외했습니다. 모델 가격표·캐시 과금·환율 기준이 명확하지 않았기 때문입니다.

ISSUE-023은 COMPLETED로 archive했고, 이 블록이 운영 측정 캠페인의 마감 기록입니다.
