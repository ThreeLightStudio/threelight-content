---
id: "1f03azjg"
slug: "studio-content-bridge"
type: "log"
language: "ko"
title: "Incident 018: ThreeLight Studio의 공개 기록을 canonical content로 연결했습니다"
summary: "ThreeLight Studio의 공개 Project와 Atlas 원본을 canonical Markdown으로 보존하고, 양쪽의 일치 여부를 검사할 수 있도록 연결한 과정을 기록합니다."
createdAt: "2026-08-13T01:38:32.605+09:00"
updatedAt: "2026-08-13T01:39:35.092+09:00"
status: "draft"
date: "2026-08-13"
topics:
  - "incident"
  - "content-architecture"
  - "migration"
  - "canonical-source"
  - "validation"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "System Protocol"
    order: 18
    tags:
      - "Incident"
      - "Content Architecture"
      - "Migration"
      - "Canonical Source"
      - "Validation"
    narrative: "ThreeLight Studio가 보유하던 공개 Project와 Atlas 기록을 별도 canonical Markdown으로 보존하고, 원본과의 일치 여부를 검사하는 경계를 만든 기록입니다."
  record:
    atlasTime: "ThreeLight Studio의 공개 콘텐츠가 별도 canonical source로 선반영된 시점"
    actualWork: "공개 Project와 지원되는 Atlas 원본을 Markdown 문서로 변환하고, write/check/reconcile 흐름과 identity·해시·curated 예외 검증을 연결했습니다."
    remainingCost: "현재는 일회성 마이그레이션과 검증 단계이므로, canonical Markdown을 Studio와 다른 소비자가 런타임 또는 빌드 시 안전하게 읽는 방식은 이후 정해야 합니다."
    relatedLayers:
      - "surface"
      - "lower"
  relatedDocuments:
    - "zhv1n2hb"
    - "7sJjYFKa"
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Canonical Content Source"
    - "Public Content Migration"
  blocks:
    -
      id: "incident-018-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "studio-content-bridge-technical"
      type: "concept"
      format: "markdown"
    -
      id: "studio-content-bridge-flow"
      type: "diagram"
      format: "markdown"
    -
      id: "studio-content-bridge-insight"
      type: "insight"
      format: "markdown"
    -
      id: "studio-content-bridge-cost"
      type: "note"
      format: "markdown"

---
<!-- threelight-atlas-block:incident-018-narrative -->

## Incident Log 018 // 기록의 저장소를 분리하다

ThreeLight Studio가 커질수록 한 가지 문제가 선명해졌습니다. 사이트가 보여주는 Project와 Atlas 기록을 Studio 저장소 안에서만 관리하면, 실제 작업의 내용과 그 내용을 보여주는 표면이 다시 한곳에 묶입니다. 문구를 고치거나 기록을 추가할 때마다 애플리케이션 데이터와 공개 콘텐츠를 함께 다뤄야 하고, 다른 채널이 같은 내용을 필요로 하면 또 복사해야 합니다.

그래서 우리는 Studio에 있던 공개 기록을 별도의 canonical content 저장소로 옮기기로 했습니다. 중요한 것은 Studio를 없애는 것이 아니라, Studio가 콘텐츠의 소유자가 되지 않도록 경계를 다시 긋는 일이었습니다. 이번 사건의 중심 질문은 다음과 같았습니다.
**“ThreeLight Studio의 공개 Project와 Atlas 기록을 사람이 검토할 수 있는 원본으로 보존하면서, 기존 표면과의 차이도 계속 발견할 수 있을까?”**

<!-- threelight-atlas-block:studio-content-bridge-technical -->

## Technical Explanation // 가져오기, 보존, 검증을 한 흐름으로 묶다

새로운 저장소의 기본 단위는 YAML frontmatter와 Markdown 본문을 가진 canonical document입니다. Project와 Atlas 기록은 이 형식으로 보존하고, 언어는 문서마다 명시합니다. Atlas의 블록 ID와 타입은 메타데이터로 남기되, 본문은 일반 Markdown으로 읽고 검토할 수 있게 평탄화했습니다. Studio 내부 링크는 원본 저장소 밖에서도 의미를 잃지 않도록 공개 Studio URL로 정규화했습니다.

가져오기 범위는 공개 Project 네 종류와 현재 지원되는 Atlas 원본 기록입니다. `write`는 아직 없는 canonical 문서만 만들고, 이미 있는 문서가 원본과 다르면 조용히 덮어쓰지 않고 실패합니다. `check`는 파일을 바꾸지 않은 채 canonical identity, 본문 구조, 해시가 Studio 원본과 맞는지 확인하며, `reconcile`은 새 메타데이터 규칙을 반영해야 할 때 승인된 범위 안에서 기존 비-curated Atlas 문서를 의도적으로 갱신하는 통로가 됩니다.

이 구조는 단순한 파일 복사가 아닙니다. 문서 ID, slug, 언어, 블록 앵커를 보존하고, 공개 redaction이 필요한 문서는 승인된 fingerprint로 별도 기록합니다. 현재 검증 결과는 Studio source와 일치하는 문서 42개와 승인된 curated 문서 2개를 확인하는 단계까지 도달했습니다.

<!-- threelight-atlas-block:studio-content-bridge-flow -->

## As-Is / To-Be // Studio가 원본이 되지 않게 연결하기

```mermaid
flowchart LR
  A["ThreeLight Studio<br/>공개 Project · Atlas 원본"] -->|"write / transform"| B["ThreeLight Content<br/>canonical Markdown"]
  B -->|"check<br/>identity · hash · structure"| A
  B -->|"future consumer read"| C["Studio projection · publishing · agent tools"]
```

이전에는 콘텐츠와 표면이 같은 저장소 안에서 함께 움직였습니다. 이제 Studio 원본을 한 번 가져온 뒤, 사람이 읽고 Git으로 검토할 수 있는 Markdown을 canonical source로 둡니다. Studio와 canonical source의 차이는 자동 동기화로 숨기지 않고, 명시적인 검사 결과로 드러내는 방식입니다.

<!-- threelight-atlas-block:studio-content-bridge-insight -->

## Applied Insight // 연동의 핵심은 실시간 연결이 아니라 소유권의 이동이다

이번 작업에서 가장 중요한 결정은 “Studio가 Content를 런타임에 fetch한다”는 기능을 바로 만드는 것이 아니었습니다. 먼저 콘텐츠를 애플리케이션 데이터에서 분리하고, 새 canonical 문서가 무엇을 보존했는지와 원본에서 무엇이 달라졌는지를 검증할 수 있게 만드는 것이 우선이었습니다.

이렇게 하면 ThreeLight Studio는 여전히 사람을 만나는 표면으로 남고, ThreeLight Content는 Project, Atlas, 향후 다른 소비자가 함께 읽을 수 있는 텍스트 원본이 됩니다. 문서가 Markdown과 작은 메타데이터로 남기 때문에 변경 이유는 Git diff로 확인할 수 있고, 특정 UI나 라우트가 콘텐츠의 의미를 독점하지 않습니다. 이번 연동은 새 CMS나 MCP 서버를 추가한 일이 아니라, 여러 표면이 같은 콘텐츠를 바라볼 수 있도록 첫 번째 source boundary를 만든 일입니다.

<!-- threelight-atlas-block:studio-content-bridge-cost -->

## Remaining Cost // 원본을 옮긴 다음에 생기는 운영 비용

첫째, 이번 단계는 일회성 마이그레이션과 검증 흐름을 만든 것이지, Studio와 Content 사이의 런타임 webhook이나 자동 배포를 만든 것은 아닙니다. 이후 Studio가 canonical Markdown을 직접 소비할지, 빌드 시 projection을 만들지, 다른 채널이 별도 변환을 맡을지는 실제 소비 요구가 생겼을 때 결정해야 합니다.

둘째, 콘텐츠가 바뀔 때마다 `check`를 다시 실행하고, 의도적인 Atlas 구조 변경에는 `reconcile`을 사용해야 합니다. 공개 redaction 문서를 수정하면 승인 fingerprint도 함께 갱신해야 하므로, 편집 권한과 검토 절차가 남아 있습니다.

셋째, 아직 catalog, publisher, MCP, webhook 자동화는 이 저장소에 존재하지 않습니다. 지금 완료된 것은 콘텐츠의 소유권과 검증 경계를 분리한 일입니다. 다음 비용은 이 원본을 실제 소비자가 안전하게 읽는 방법을, 필요 이상으로 넓히지 않고 하나씩 정하는 데 있습니다.
