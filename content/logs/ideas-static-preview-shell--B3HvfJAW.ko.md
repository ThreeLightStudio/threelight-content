---
id: "B3HvfJAW"
slug: "ideas-static-preview-shell"
type: "log"
language: "ko"
title: "Incident 018: Ideas Lab을 정적 HTML preview와 mock analytics 워크벤치로 확장했습니다"
summary: "Ideas Lab에서 생성형 랜딩 HTML, fullscreen preview, mock analytics를 분리해 아이디어 검증 속도를 높인 구조적 결정의 기록입니다."
createdAt: "2026-06-09T14:13:44+09:00"
updatedAt: "2026-06-09T14:13:44+09:00"
status: "published"
date: "2026-06-09"
topics:
  - "incident"
  - "ideas-lab"
  - "preview"
  - "html"
  - "analytics"
  - "validation"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 15
    tags:
      - "Incident"
      - "Ideas Lab"
      - "Preview"
      - "HTML"
      - "Analytics"
      - "Validation"
    narrative: "아이디어를 목록에 보관하는 데서 멈추지 않고, 랜딩 화면 수준의 설득력과 전환 신호를 빠르게 확인하는 실험 워크벤치를 만든 기록입니다."
  record:
    atlasTime: "Ideas Lab이 단순 목록에서 HTML 랜딩 검증 워크벤치로 확장된 시점"
    actualWork: "Ideas 페이지에 생성형 랜딩 프롬프트, 정적 HTML 샘플, fullscreen preview, localStorage 기반 방문/이메일/CVR mock analytics를 연결하고, 여러 아이디어의 랜딩 HTML을 raw import로 관리했습니다."
    remainingCost: "raw HTML preview는 빠른 실험에는 유리하지만 보안 격리, 스타일 충돌, 실제 분석 이벤트 전송, 이메일 저장소 연결은 아직 실서비스 수준으로 분리해야 합니다."
    relatedLayers:
      - "surface"
      - "observation"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
    - "Ideas Lab"
    - "Preview"
    - "Mock Analytics"
    - "Static HTML"
  blocks:
    -
      id: "incident-018-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "ideas-static-preview-technical"
      type: "concept"
      format: "markdown"
    -
      id: "ideas-static-preview-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:incident-018-narrative -->

## Incident Log 018 // 아이디어 검증을 React 화면 밖으로 열어두다

Ideas Lab의 원래 역할은 아이디어를 목록으로 정리하는 것이었습니다. 하지만 목록만으로는 아이디어가 실제 방문자에게 설득력이 있는지 알 수 없었습니다. 제품명, 문제, 해결책, 타겟 유저가 좋아 보여도, 랜딩 화면에서 이메일을 남기고 싶을 만큼 구체적인지는 별개의 문제였습니다.

이번 릴리즈에서는 Ideas Lab을 작은 검증 워크벤치로 확장했습니다. 아이디어별 HTML 랜딩을 raw import로 보관하고, React 화면은 그 HTML을 preview/fullscreen으로 보여주며, 폼 제출을 localStorage 기반 mock analytics로 기록합니다. 방문자 수, 이메일 수, CVR은 실제 데이터베이스 없이도 화면 설득력의 초기 신호를 보여줍니다.

중심 질문은 다음이었습니다.
**'아직 제품을 만들기 전에도, 랜딩 페이지 수준의 신호를 빠르게 보고 아이디어의 다음 행동을 결정할 수 있을까?'**

<!-- threelight-atlas-block:ideas-static-preview-technical -->

## Technical Explanation // HTML 콘텐츠와 React 검증 shell의 분리

핵심 구조는 HTML 콘텐츠와 검증 shell의 분리입니다.

아이디어별 랜딩 페이지는 `src/pages/ideas/*.html`에 정적 HTML로 저장되고, `Ideas.tsx`는 `?raw` import로 이 문자열을 읽습니다. React는 콘텐츠를 직접 컴포넌트화하지 않고 preview shell, fullscreen route, form event interception, localStorage metric update만 담당합니다.

이 덕분에 랜딩 화면은 빠르게 교체할 수 있고, React shell은 아이디어 목록, 상태, preview, waitlist metric 같은 검증 운영 기능에 집중할 수 있습니다.

<!-- threelight-atlas-block:ideas-static-preview-cost -->

## Remaining Cost // 빠른 검증과 안전한 렌더링 사이의 거리

raw HTML preview는 속도가 장점이지만, 장기적으로는 격리 비용을 만듭니다. 외부에서 생성된 HTML을 그대로 렌더링한다면 script 차단, style scope, form target 제한, analytics 이벤트 검증이 필요합니다.

따라서 현재 구조는 내부 실험용으로 두고, 공개 사용자 입력을 받는 단계에서는 iframe sandbox나 제한된 Markdown/JSON schema 기반 렌더러로 옮기는 판단이 필요합니다. 이번 결정의 가치는 빠른 검증 경로를 만든 것이고, 남은 비용은 그 경로를 제품 보안 경계 안으로 들여오는 일입니다.
