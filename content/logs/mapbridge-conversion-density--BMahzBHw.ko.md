---
id: "BMahzBHw"
slug: "mapbridge-conversion-density"
type: "log"
language: "ko"
title: "Incident 017: MapBridge 웹 배포와 앱 배포 준비를 위한 전환 화면 및 모바일 density 기준을 정리했습니다"
summary: "Ideas Lab 안의 MapBridge 실험이 공개 웹 서비스로 배포되고 앱 배포를 준비하는 단계로 넘어가며, 전환 행동과 모바일 compact density의 접근성 하한선을 함께 정리한 기록입니다."
createdAt: "2026-06-09T14:13:44+09:00"
updatedAt: "2026-06-09T14:13:44+09:00"
status: "published"
date: "2026-06-09"
topics:
  - "incident"
  - "ideas-lab"
  - "mapbridge"
  - "landing"
  - "mobile"
  - "typography"
  - "conversion"
  - "app-release"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 16
    tags:
      - "Incident"
      - "Ideas Lab"
      - "MapBridge"
      - "Landing"
      - "Mobile"
      - "Typography"
      - "Conversion"
      - "App Release"
    narrative: "아이디어 목록의 한 항목을 공개 배포된 제품 흐름으로 끌어올리면서, 앱 배포 전 모바일 접근성 하한선까지 함께 고정한 기록입니다."
  record:
    atlasTime: "Ideas Lab의 MapBridge 항목이 설명 카드에서 공개 배포된 서비스와 앱 배포 준비 흐름으로 넘어간 시점"
    actualWork: "Ideas Lab의 MapBridge 항목(`/lab/ideas/idea-mapbridge`)에 정적 랜딩 HTML을 연결하고, 공개 웹 서비스([mapbridge.threelight-studio.com](https://mapbridge.threelight-studio.com/)) 배포 맥락과 앱 배포 준비 상태를 문서화했습니다. 동시에 모바일 compact typography density 리서치와 이슈를 남겨 공유 UI가 앱 화면에서 과밀해지지 않도록 기준을 세웠습니다."
    remainingCost: "웹 서비스는 배포되었지만 앱 배포 전에는 실제 지도 텍스트 파싱, 단축 링크 처리, 모바일 공유 확장, density token의 프로덕션 컴포넌트 적용을 계속 검증해야 합니다."
    relatedLayers:
      - "surface"
      - "observation"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Ideas Lab"
    - "MapBridge"
    - "Landing Page"
    - "Mobile Density"
    - "Conversion"
    - "App Release"
  blocks:
    -
      id: "incident-017-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "mapbridge-density-technical"
      type: "concept"
      format: "markdown"
    -
      id: "mapbridge-density-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-017-narrative -->

## Incident Log 017 // Ideas Lab의 지도 변환 아이디어를 배포 가능한 제품 흐름으로 압축하다

이 기록은 갑자기 독립 제품 MapBridge를 소개하는 글이 아니라, [Ideas Lab](https://threelight-studio.com/lab/ideas)에 쌓아 둔 검증 대상 중 하나가 실제 배포 흐름으로 넘어간 사건입니다. 내부 실험의 시작점은 [MapBridge 아이디어 상세](https://threelight-studio.com/lab/ideas/idea-mapbridge)에 남아 있고, 공개 웹 서비스는 [mapbridge.threelight-studio.com](https://mapbridge.threelight-studio.com/)에 배포되었습니다. 다음 단계로는 앱 배포를 준비하고 있습니다.

MapBridge의 출발점은 단순합니다. 친구는 네이버 지도 링크를 보내고, 동료는 Google Maps만 쓰고, 한국 사용자는 카카오맵에서 다시 검색합니다. 서로 다른 지도 앱을 쓰는 사람들에게 같은 장소를 전달하려면 복사, 검색, 재공유가 반복됩니다.

처음에는 이 문제를 Ideas 목록의 텍스트 카드로 설명했습니다. 하지만 공개 배포와 앱 배포를 준비하는 단계에서는 설명만으로 부족했습니다. 사용자가 문제를 이해하고, 지도 변환 행동을 상상하고, 출시 알림이나 테스트 초대를 위해 이메일을 남기는 장면까지 한 화면에 잡아야 했습니다.

그래서 이번 릴리즈에서는 MapBridge를 정적 랜딩 화면과 공개 배포 맥락으로 끌어올렸습니다. 페이지는 장소명, 주소, 지도 텍스트를 붙여 넣는 행동과 Google Maps, 네이버 지도, 카카오맵으로 여는 선택지를 중심에 두고, waitlist 폼과 베타 개선 영역을 함께 배치했습니다.

중심 질문은 다음이었습니다.
**'아이디어 목록에서 출발한 실험을 공개 웹 서비스와 앱 배포 준비 단계로 옮길 때, 사용자가 문제와 해결책을 한 화면에서 이해할 만큼 충분히 구체적인 제품 장면을 만들 수 있을까?'**

<!-- threelight-atlas-block:mapbridge-density-technical -->

## Technical Explanation // Ideas preview, 공개 배포, 모바일 density 기준의 동시 설계

구현은 세 층으로 나누었습니다.

첫째, 빠른 실험과 studio 내부 preview를 위해 `src/pages/ideas/mapbridge.html`에 정적 랜딩 HTML을 보관했습니다. React의 Ideas shell은 이 HTML을 raw import로 불러와 `/lab/ideas/idea-mapbridge` 상세 화면과 preview 흐름에서 보여주고, 폼 제출은 mock waitlist metric으로 기록합니다.

둘째, 공개 웹 서비스는 [mapbridge.threelight-studio.com](https://mapbridge.threelight-studio.com/)에 배포된 상태로 문서화했습니다. Atlas 글에서는 내부 실험 경로와 공개 배포 경로를 함께 링크해, 독자가 MapBridge를 맥락 없이 갑자기 만나는 느낌을 줄였습니다.

셋째, 앱 배포 준비를 위해 `_docs/research/mapbridge_mobile_typography_density_self_research.md`와 `ISSUE-052`에 compact density 기준을 남겼습니다. 핵심은 의미 있는 텍스트를 14px 아래로 내리지 않고, 제목, 본문, 버튼 라벨, 결과 카드 padding을 함께 조정하는 것입니다.

<!-- threelight-atlas-block:mapbridge-density-cost -->

## Remaining Cost // 웹 배포 이후 앱 배포 전까지의 검증 비용

웹 서비스는 이미 공개되었지만, 앱 배포 전에는 화면 밀도와 입력 흐름을 더 엄격하게 검증해야 합니다. 주소 감지, 지도별 검색 URL 정규화, 단축 링크 해석, 모바일 공유 sheet 연동, 실패 케이스 안내가 실제 제품화의 남은 비용입니다.

또한 density 기준은 문서화되었지만 아직 공유 UI 패키지의 token object로 완전히 이동하지 않았습니다. 다음 단계에서는 `density?: 'regular' | 'compact'` 같은 명시적 API로 웹과 모바일의 책임을 분리해야 합니다.
