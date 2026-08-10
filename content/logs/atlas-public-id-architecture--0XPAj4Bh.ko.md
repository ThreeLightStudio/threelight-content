---
id: "0XPAj4Bh"
slug: "atlas-public-id-architecture"
type: "log"
language: "ko"
title: "Incident 009: 제목, URL, 파일명이 서로 발목 잡지 않도록 Atlas 식별자 체계를 다시 설계했습니다"
summary: "Atlas 기록이 늘어날 때 제목, URL, 파일명이 서로 충돌하지 않도록 uid, publicId, slug, createdAt, 파일명 규칙을 분리해 재정비한 과정을 기록합니다."
createdAt: "2026-06-03T09:00:00+09:00"
updatedAt: "2026-06-03T09:00:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "data-architecture"
  - "routing"
  - "content-management"
  - "identity"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 9
    tags:
      - "Incident"
      - "Data Architecture"
      - "Routing"
      - "Content Management"
      - "Identity"
    narrative: "제목이 곧 주소이자 파일명이던 초기 구조를 해체하고, 내부 영구 ID와 공개 URL ID, 작성일 정렬, 사람이 찾기 쉬운 JSON 파일명을 분리해 Atlas의 장기 운영 기반을 정리한 세션 기록입니다."
  record:
    atlasTime: "Atlas Incident Archive 식별자 체계 재정비 시점"
    actualWork: "Atlas 노드에 uid/publicId/slug와 createdAt/updatedAt을 추가하고, URL과 JSON 파일명을 slug-publicId 형식으로 전환함"
    remainingCost: "향후 새 기록을 추가할 때 publicId, createdAt, 파일명을 빠뜨리지 않도록 작성 절차와 자동 검증을 더 보강해야 하는 운영 비용"
    relatedLayers:
      - "surface"
      - "lower"
      - "core"
  relatedDocuments:
    - "xjQyUWtT"
    - "emdvOgPl"
  appliedProjectLabels:
    - "Atlas Incident Archive"
    - "Structured JSON Content"
    - "Public ID Core Foundation"
  blocks:
    -
      id: "atlas-public-id-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "atlas-public-id-technical"
      type: "concept"
      format: "markdown"
    -
      id: "atlas-public-id-as-is-to-be"
      type: "diagram"
      format: "markdown"
    -
      id: "atlas-public-id-insight"
      type: "insight"
      format: "markdown"
    -
      id: "atlas-public-id-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:atlas-public-id-narrative -->

## Incident Log 009 // 제목이 곧 주소였던 구조를 분리하다

처음 Atlas는 아주 단순하게 시작했습니다. 글 제목에서 자연스럽게 뽑은 `id`가 URL이 되고, JSON 파일명도 거의 같은 값을 사용했습니다. 데이터가 몇 개 없을 때는 이 방식이 빠르고 직관적이었습니다. 문제는 기록이 늘어나는 순간부터였습니다.

같은 주제를 다루는 글이 여러 번 나오거나, 제목을 더 좋은 문장으로 고치고 싶어지는 순간 주소와 파일명까지 같이 흔들립니다. 제목은 독자에게 보이는 문장이고, URL은 공유되는 주소이며, 파일명은 우리가 관리하는 저장 위치입니다. 이 세 가지가 한 몸처럼 움직이면 작은 문구 수정도 구조 변경처럼 커집니다.

그래서 우리는 Atlas를 계속 쌓아갈 수 있는 기록 시스템으로 보기 시작했습니다. 제목은 자유롭게 바뀔 수 있어야 하고, 파일은 사람이 찾기 쉬워야 하며, 내부 연결은 절대 흔들리지 않아야 했습니다. 이번 세션은 그 기준을 실제 코드와 데이터에 심은 작업이었습니다.

<!-- threelight-atlas-block:atlas-public-id-technical -->

## Technical Explanation // uid, publicId, slug, createdAt의 역할 분담

이번 변경의 핵심은 식별자를 하나 더 만드는 것이 아니라, 각 값의 책임을 분리하는 것이었습니다.

`uid`는 내부 영구 식별자입니다. 관계 연결, 마이그레이션, 히스토리 추적에서 절대 바뀌지 않는 기준으로 사용합니다. `publicId`는 URL과 파일명에 노출되는 8자리 공개 식별자입니다. 처음에는 URL-safe 64진수 문자셋을 검토했지만, 구분자인 `-`가 publicId 안에 들어오면 사람이 읽을 때 혼란이 생길 수 있었습니다. 그래서 최종적으로 `A-Z`, `a-z`, `0-9`만 사용하는 Base62로 고정했습니다.

`slug`는 사람이 읽을 수 있는 주소 힌트입니다. 최종 URL node segment와 JSON 파일명은 `slug-publicId`로 맞췄습니다. 예를 들면 이 글의 파일명은 `atlas-public-id-architecture-0XPAj4Bh.json`이고, URL도 같은 node segment를 사용합니다.

마지막으로 최신 글 정렬 기준도 정리했습니다. `updatedAt`은 문구 수정과 유지보수 추적에 필요하지만, 목록 순서에 쓰면 작은 수정만으로 글이 위로 튀어 오릅니다. 그래서 `_LATEST_RECORDS`와 featured document는 `createdAt` 기준으로 정렬하고, 같은 날짜 안에서만 `order`를 보조 기준으로 사용했습니다.

<!-- threelight-atlas-block:atlas-public-id-as-is-to-be -->

## As-Is / To-Be // 제목, URL, 파일명을 분리한 실제 예시

식별자 개편 전에는 사람이 읽는 제목이 주소와 파일 관리에도 너무 강하게 묶여 있었습니다. 제목을 바꾸면 URL 힌트도 흔들리고, JSON 파일명도 같이 바꿔야 하는지 매번 판단해야 했습니다.

```text
As-Is
제목: Incident 009: 제목, URL, 파일명이 서로 발목 잡지 않도록...
URL: /atlas/frontend-systems/incident-009-title-url-file-name...
파일명: incident-009-title-url-file-name....json
정렬: 화면 표시 순서와 생성 시점이 order 하나에 섞임
문제: 제목 수정이 URL, 파일명, 링크 안정성까지 같이 흔듦
```

개편 후에는 역할을 나누었습니다. `uid`는 내부 영구 식별자, `publicId`는 외부에 노출되는 짧은 공개 ID, `slug`는 사람이 읽는 URL 힌트, `createdAt`은 생성 시점 정렬 기준, 파일명은 `slug-publicId.json` 형식으로 둡니다.

```text
To-Be
uid: 949fd335-8b2c-4ac6-bab3-1d57470409d1
publicId: 0XPAj4Bh
slug: atlas-public-id-architecture
URL: /atlas/frontend-systems/atlas-public-id-architecture-0XPAj4Bh
파일명: atlas-public-id-architecture-0XPAj4Bh.json
정렬: createdAt으로 최신 기록 판단, order로 territory 내부 표시 순서 관리
효과: 제목을 다듬어도 내부 연결과 공개 주소가 흔들리지 않음
```

핵심은 UUID를 사용자가 보게 만드는 것이 아니라, 사용자에게 보이는 짧은 ID와 내부 추적용 ID를 분리하는 것입니다. 그래서 URL은 읽을 수 있고, 파일명은 찾을 수 있고, 내부 연결은 오래 버틸 수 있습니다.

<!-- threelight-atlas-block:atlas-public-id-insight -->

## Applied Insight // 파일명은 UUID가 아니라 slug-publicId로 둔다

파일명 후보는 크게 두 가지였습니다. 하나는 UUID를 그대로 쓰는 방식이고, 다른 하나는 URL node segment와 같은 `slug-publicId.json`을 쓰는 방식이었습니다.

UUID 파일명은 충돌 가능성이 거의 없지만, 사람이 파일을 찾을 때 의미가 없습니다. 반대로 순수 slug 파일명은 읽기 쉽지만 제목과 주제가 겹칠 때 다시 충돌합니다. `slug-publicId.json`은 이 둘 사이의 균형점이었습니다. 사람이 대략 어떤 글인지 바로 알아볼 수 있고, publicId가 뒤에 붙어 중복 제목도 안전하게 막아줍니다.

이 결정으로 Atlas는 네 가지 층을 갖게 되었습니다. 화면 제목은 자유롭게 바뀔 수 있고, `slug`는 사람이 읽는 힌트가 되며, `publicId`는 URL과 파일명을 안전하게 구분하고, `uid`는 내부 연결을 고정합니다. 이제 제목, URL, 파일명, 내부 연결이 서로의 발목을 잡지 않습니다.

<!-- threelight-atlas-block:atlas-public-id-cost -->

## Remaining Cost // 자동 검증과 작성 루틴

이번 작업으로 현재 Atlas 데이터는 정리됐지만, 남은 비용도 분명합니다.

첫째, 새 글을 추가할 때 `uid`, `publicId`, `slug`, `createdAt`, `updatedAt`, JSON 파일명을 모두 맞춰야 합니다. 지금은 사람이 직접 생성하고 확인하지만, 앞으로 기록 수가 더 늘어나면 누락 가능성이 생깁니다.

둘째, publicId는 Base62 8자리라는 규칙을 지켜야 합니다. URL 구분자와 충돌하지 않도록 `-`와 `_`를 제외했기 때문에, 생성기와 검증 로직을 계속 같은 기준으로 유지해야 합니다.

셋째, `_LATEST_RECORDS`는 `createdAt` 기준이라는 운영 원칙을 잊지 않아야 합니다. 문구 수정은 `updatedAt`에 남기되, 독자에게 보이는 최신 글 순서는 실제 작성/발행 순서를 따라야 합니다.

다음 단계의 좋은 개선은 Atlas 기록 생성용 작은 스크립트입니다. slug를 입력하면 uid, publicId, 파일명, 기본 JSON 템플릿, roadmaps 등록 초안을 한 번에 만들어 주는 방식이면, 이번에 정한 구조를 더 안정적으로 유지할 수 있습니다.
