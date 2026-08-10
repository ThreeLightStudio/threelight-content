---
id: "zhv1n2hb"
slug: "threelight-studio"
type: "project"
language: "ko"
title: "ThreeLight Studio — 개인 엔지니어링 스튜디오"
summary: "포트폴리오, 엔지니어링 로그, 컴포넌트 연구실, Atlas 아카이브, 공개 실험 기록을 한 곳에서 운영하는 개인 엔지니어링 스튜디오입니다. 설계부터 배포까지 직접 책임지고, active product와 archive proof를 계속 연결합니다."
createdAt: "2026-06-06T00:00:00+09:00"
updatedAt: "2026-06-18T00:00:00+09:00"
status: "active"
topics:
  - "react"
  - "typescript"
  - "vite"
  - "tailwind-css-v4"
  - "bun"
  - "cloudflare-pages"
---
포트폴리오, 엔지니어링 로그, 컴포넌트 연구실, Atlas 아카이브, 공개 실험 기록을 한 곳에서 운영하는 개인 엔지니어링 스튜디오입니다. 설계부터 배포까지 직접 책임지고, active product와 archive proof를 계속 연결합니다.

**Category:** Personal Project

**Period:** 2026.05 — PRESENT · LIVE

**Reference Version:** 기준 버전: v1.13.0 (최신 프로덕션)


## Overview

**Intro:** ThreeLight는 웹사이트보다 먼저, 일을 대하는 태도에서 출발했습니다. 세 가지 빛이 한 점에서 만나 하얀 빛이 되는 구조가 브랜드의 핵심 상징입니다.

### RED

**Description:** 무언가를 시작하게 만드는 힘

### GREEN

**Description:** 실험을 오래 이어가는 힘

### BLUE

**Description:** 흩어진 생각을 구조로 세우는 힘

### WHITE (白 · Baek)

**Description:** 세 빛이 중앙에서 만나면 하얀 빛이 된다. white light이기도 하고, 운영자 성씨인 백(Baek)과도 겹치는 개인적인 표식입니다.

## 왜 만들었는가

**Date:** 2026.05

### [PROBLEM]

**Text:** 흔한 포트폴리오 템플릿은 기술 스택 나열에서 멈춘다. 왜 그 선택을 했는지, 어떤 판단이 있었는지, 실험이 어떻게 이어지는지는 보이지 않는다.

### [WHY_THIS_DESIGN]

**Text:** 포트폴리오를 전시 공간이 아닌 개인 작업실로 쓰기로 했다. 혼자 돌릴 수 있어야 하고, 언제든 빠르게 고칠 수 있어야 하고, 새로운 실험을 바로바로 반영할 수 있어야 했다. 이 세 조건이 기술 구조를 통째로 결정했다.

### ● 단일 운영 구조

**Text:** 팀 없는 개인 프로젝트는 빌드, 배포, 콘텐츠 수정이 전부 내 손에서 돌아간다. 무거운 빌드 과정을 버리고 Vite와 Bun을 골라 수정에서 확인까지 걸리는 시간을 줄였다.

### ● 기록과 실험의 분리

**Text:** 포트폴리오, 로그, 연구실, Atlas 아카이브는 밀도와 역할이 전부 다르다. React 컴포넌트 단위로 화면을 나눠 각 영역이 자기 역할에만 집중하도록 구조를 잡았다.

### 방문자가 무엇을 보러 왔는지에 따라 화면 밀도와 증거 유형을 분리

```mermaid
flowchart TB
  subgraph intent["방문자 질문"]
    Q1["이 사람 실력이 있나?"]
    Q2["왜 이렇게 설계했나?"]
    Q3["지금 뭐를 실험 중인가?"]
    Q4["최근에 뭐가 바뀌었나?"]
  end
  subgraph projects["/projects — 증거 레이어"]
    P1["portfolio.json<br/>타임라인 + HUD + CV"]
    P2["details/*.json<br/>판단·구현·다이어그램"]
    P3["Milestone deep-link<br/>한 건의 결정으로 줌인"]
  end
  subgraph atlas["/atlas — 판단 기록"]
    A1["Incident 카드"]
    A2["선택 당시 맥락 보존"]
    A3["Markdown + Mermaid 블록"]
  end
  subgraph lab["/lab — 살아 있는 샌드박스"]
    L1["Vanilla state 프리뷰"]
    L2["Typography token 스펙"]
    L3["알고리즘 실험 데모"]
  end
  subgraph changelog["Changelog — 릴리스 내러티브"]
    C1["버전별 변경 요약"]
    C2["프로덕션 기준점 표시"]
  end
  Q1 --> P1
  Q1 --> P2
  Q2 --> A1
  Q2 --> A2
  Q3 --> L1
  Q3 --> L3
  Q4 --> C1
  P2 --> P3
```

한 페이지에 전부 넣지 않았습니다. 면접관·리뷰어가 던지는 질문 유형별로 증거가 놓인 경로를 미리 설계해 두었습니다.


## 기술 선택과 이유

### 1인 운영 조건에 최적화된 정적 스택 설계

#### STATUS: PRODUCTION_STABLE

**Tags:** React-Component-Isolation, Vite-Fast-HMR, Tailwind-Design-Tokens, SSG-Cloudflare-CDN, GA4-Monitoring

### React

**Text:** 포트폴리오, 로그, Lab, Atlas처럼 성격이 다른 화면들을 한 사이트에 담으려면 각 영역의 경계를 명확히 그어야 한다. 컴포넌트 단위로 UI 책임을 분리하는 React가 이 조건에 잘 맞았다.

### Vite + Bun

**Text:** 혼자 운영하는 프로젝트는 방향이 자주 바뀐다. 폰트 하나, 색상 하나 고칠 때도 결과를 빨리 봐야 다음 판단이 나온다. HMR이 빠른 Vite와 실행이 가벼운 Bun을 조합해 수정 주기 자체를 줄였다.

### Tailwind CSS v4

**Text:** 어두운 배경, 격자, 발광 색상, 터미널형 패널 같은 시각 요소는 직접 눈으로 보면서 빠르게 조정해야 한다. Tailwind는 유틸리티 클래스를 바로 붙이고 떼면서 즉각적으로 결과를 확인할 수 있어 이 실험 방식과 잘 맞았다.

### SSG + Cloudflare Pages

**Text:** 이 사이트는 서버 상태를 다루는 앱이 아니다. 방문자가 빠르게 진입할 수 있으면 충분하다. SSG로 배포 구조를 단순하게 유지하고, Cloudflare Pages의 엣지 CDN으로 첫 로딩 속도를 잡았다.

### Google Analytics 4

**Text:** 1인 운영 사이트로서 사용자 유입 분석과 행동 양상을 정량적으로 관측하기 위해 GA4(gtag.js) 연동을 추가했습니다. 방문 경로 및 이벤트 데이터 수집을 통해 향후 기술 문서의 가치와 콘텐츠 배포 전략을 정교하게 측정합니다.

### Component Lab에서 ThreeLight UI 공개 패키지로 이어지는 승격 흐름

```mermaid
flowchart TB
  subgraph sandbox["1. 격리 실험 (Component Lab)"]
    CL["Component Lab<br/>Vanilla UI/CSS 실험"]
    AL["Algorithm Lab<br/>APCA 대비율/색상/수학 모델 검증"]
  end
  subgraph studio["2. Studio 실전 적용"]
    TOKENS["Readable design tokens"]
    COMPONENTS["React 화면 컴포넌트"]
    GUARD["readable-text guard"]
  end
  subgraph package["3. 공개 패키지화 — ThreeLight UI"]
    UI["@threelight/ui<br/>CSS contract + role tokens"]
    REACT["@threelight/ui-react<br/>React adapters"]
    UIGUARD["@threelight/ui-guard<br/>readability checks"]
  end
  subgraph archive["4. 판단 자산화"]
    ATLAS["Atlas Incident 아카이브<br/>선택 당시 맥락 보존"]
  end
  CL -->|실험/가독성 검증| TOKENS
  TOKENS --> COMPONENTS
  TOKENS --> UI
  COMPONENTS --> REACT
  GUARD --> UIGUARD
  AL -->|계산 모델 검증| COMPONENTS
  UI --> ATLAS
  REACT --> ATLAS
  UIGUARD --> ATLAS
```

격리된 Vanilla UI/CSS 실험에서 검증한 가독성 규칙과 컴포넌트 계약을 ThreeLight UI의 npm 패키지 계열로 분리했습니다.


## 주요 구현 특징

### 인터랙티브 3D 브랜드 로고

**Description:** 마우스를 움직이면 홀로그래픽 틸트와 RGB 광원이 실시간으로 반응하는 SVG 로고. 올려두면 6개 아암이 방사형으로 터지며 궤도 회전 애니메이션으로 이어진다. CSS perspective와 SVG transform을 조합해 3D 깊이감을 냈다.

### Atlas 기록 아카이브

**Description:** 개발 중 내린 판단과 그 이유를 사건(Incident) 단위로 쌓아두는 아카이브. 기술 선택이 브랜드 정체성으로 굳어지지 않도록 선택 당시의 맥락을 함께 남긴다.

### 컴포넌트 연구실 → ThreeLight UI

**Description:** 처음에는 디자인 시스템 컴포넌트를 프레임워크 없이 Vanilla 상태로 검증하는 내장 샌드박스였고, 이후 가독성 토큰·React adapter·guard를 분리해 공개 npm 라이브러리 프로젝트 ThreeLight UI로 확장했습니다.

### 한/영 다국어 지원

**Description:** 사이트 전체 텍스트를 translations.ts 하나에서 관리하고 런타임에 즉시 전환한다. 브라우저 언어를 자동으로 감지하고, 전환해도 URL이 바뀌거나 새로고침이 일어나지 않는다.

### 범용 고대비 테이블 컴포넌트

**Description:** 다양한 데이터 리스트를 터미널 시뮬레이션 격자 테두리와 함께 정렬하는 고정밀 재사용 컴포넌트. 모바일 가로 래핑 문제를 안전하게 커버하는 스크롤 컨테이너를 탑재하여 다양한 디바이스 환경에서 밀도 높은 정보를 깨지지 않게 보장합니다.

### APCA 감각 대비 & 모바일 스크롤 격리

**Description:** 고대비 어두운 화면에서 가독성을 보장하기 위해 APCA(감각적 명암 대비비) 알고리즘으로 사전 정렬된 디자인 토큰을 이식하고, 모바일 브라우저 환경에서 발생하던 헤더 오버플로우 편차를 스크롤 격리 구조로 제어해 완벽한 터치 조작 안정성을 제공합니다.

## 시스템 구조 요약

### 랩(Lab)과 샌드박스의 실무 활용 전략

ThreeLight Studio에서는 **컴포넌트 연구실 (Component Lab)**, **알고리즘 연구실 (Algorithm Lab)**, **접근성 검증기 (Accessibility Enforcer)를** 실험에서 제품 적용, 그리고 공개 패키지화까지 이어지는 검증 루프로 사용합니다.

1. **Component Lab → ThreeLight UI: 격리 UI 실험에서 공개 npm 라이브러리로**
   * **목적:** 프레임워크나 복잡한 전역 상태에 얽매이지 않고 CSS 레이아웃, 애니메이션, 마우스 인터랙션, 가독성 토큰을 독립적으로 검증합니다.
   * **방식:** Component Lab에서 검증한 컴포넌트 계약과 가독성 규칙을 Studio 화면에 적용한 뒤, 재사용 가능한 부분을 `@threelight/ui`, `@threelight/ui-react`, `@threelight/ui-guard` 패키지로 분리했습니다.

2. **Algorithm Lab: 계산 지향 로직의 가시화**
   * **목적:** APCA(감각적 명암 대비비) 알고리즘이나 SVG 기하학 좌표 연산처럼 눈으로 확인하기 전에는 디버깅하기 까다로운 수식을 실시간 그래프와 데이터 패널로 검증합니다.
   * **방식:** UI 렌더링 결함을 걱정할 필요 없이 오프라인 샌드박스에서 값 변화를 관찰하고, 검증된 계산 모델만 실제 화면으로 옮깁니다.

3. **Accessibility Enforcer: 엄격한 타이포그래피 검증**
   * **목적:** 정보의 확실한 가독성을 위해 WCAG 및 APCA 기준을 바탕으로 텍스트 제약을 수립합니다.
   * **방식:** `text-xs` 및 14px 미만 폰트 사용을 배제하고, 저대비/저두께 텍스트 조합을 제한합니다. 빌드 타임에는 `readable-text guard`가 AST 구조를 추적하여 raw text가 승인된 타이포그래피 컴포넌트를 거치도록 검증합니다.

### Cloudflare Pages

**Description:** SSG 정적 빌드 + 글로벌 엣지 CDN

### Vite + Bun

**Description:** 빠른 HMR, 가벼운 패키지 실행

### Tailwind CSS v4

**Description:** 유틸리티 클래스 기반 브랜드 토큰 시스템

**Project context:** PERSONAL_PROJECT · v1.13.0 · LIVE
