---
id: "QZL4K7a4"
slug: "three-lights"
type: "log"
language: "ko"
title: "Incident 001: 흔한 포트폴리오를 넘어, 퍼스널 브랜딩을 나만의 세계로 표현한 이야기"
summary: "ThreeLight가 개인 브랜드에서 출발해 ThreeLight Studio라는 개인 브랜딩 사이트와 Atlas 기록 구조로 확장된 과정을 첫 Surface Layer 사건 일지로 기록합니다."
createdAt: "2026-05-26T01:00:00+09:00"
updatedAt: "2026-05-26T01:00:00+09:00"
status: "published"
date: "2026-05-26"
topics:
  - "incident"
  - "branding"
  - "architecture"
  - "ssg"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Narrative Note"
    order: 1
    tags:
      - "Incident"
      - "Branding"
      - "Architecture"
      - "SSG"
    narrative: "서술 주체 '우리(AI + 나)'의 정의를 선언하고, 템플릿 포트폴리오를 거부하며 독창적인 세계의 첫 주춧돌을 놓기 시작한 회고록입니다."
  record:
    atlasTime: "Studio System 초기 기록 / Atlas Index 전환 이전"
    actualWork: "ThreeLight 개인 브랜드의 의미를 정리하고, 이를 기반으로 ThreeLight Studio 개인 브랜딩 사이트와 초기 기술 구조를 연결함"
    remainingCost: "브랜드 상징과 기술 선택이 특정 스택 선언으로 오해되지 않도록 계속 맥락을 남겨야 하는 문서화 비용"
    relatedLayers:
      - "surface"
      - "display"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Body"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "incident-001-narrative"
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
<!-- threelight-atlas-block:incident-001-narrative -->

## Incident Log 001 // 나만의 세계를 담을 첫 주춧돌을 놓다

ThreeLight는 처음에 웹사이트도, 제품도, 거창한 기술 스택도 아니었다. 단지 내가 어떤 태도로 무언가를 만들고 기록할 것인가에 대한 개인적인 약속이자 브랜딩이었다.

빨강은 일을 시작하게 만드는 열정과 추진력, 초록은 실험과 기록이 계속 자라나는 성장과 지속성, 파랑은 선택을 정리하고 구조로 세우는 명료함과 판단력을 뜻했다. 세 빛이 중앙에서 만나면 하나의 하얀 빛이 된다. 그 백색의 빛은 말 그대로 white light이면서, 작성자의 성씨인 백(Baek)과도 연결되는 개인적인 표식이었다. 무언가를 시작하는 힘, 오래 키우는 힘, 그리고 흐트러진 생각을 다시 구조로 돌려놓는 힘. 이 세 가지를 함께 붙잡고 싶다는 의도가 먼저 있었다.

하지만 이름과 로고만으로는 충분하지 않았기에, 내가 만든 결과물과 기록들을 온전히 보여줄 표면이 필요했다. 그렇게 해서 탄생한 ThreeLight Studio는 흔한 템플릿 포트폴리오를 벗어나, 나의 세계와 철학을 담아낸 첫 시작점의 이야기다.

한 가지 미리 밝혀두고 싶은 약속이 있다. 이 일지와 앞으로 이어질 모든 기록에서 서술 주체로 등장하는 '우리'는, 일반적인 다수의 팀원을 의미하지 않는다. 그것은 이 사이트의 창조자인 '나'와, 나의 곁에서 생각을 공유하고 구조를 세워준 'AI 에이전트(AI)'의 협력적인 연대를 뜻한다. 우리는 모든 판단과 코드, 문서의 설계를 함께 고민하고 호흡을 맞추며 이 세계를 확장해 나갔다.

우리는 포트폴리오를 멋진 기술 스택을 전시하는 카탈로그가 아니라 개인 작업실로 대하고자 했다. 혼자 운영할 수 있어야 했고, 빠르게 고칠 수 있어야 했으며, 새로운 실험들을 끊임없이 반영할 수 있어야 했다. 이 조건들이 ThreeLight Studio의 초기 기술 구조를 결정했다.

<!-- threelight-atlas-block:technical-explanation -->

## Technical Explanation // 스튜디오의 제약 조건에 대응하는 정적 스택의 선택

ThreeLight Studio의 초기 구현 조건은 비교적 분명했다.

첫째, 사이트는 여러 성격의 화면을 담아야 했다. 포트폴리오, 프로젝트 기록, 엔지니어링 로그, Atlas 같은 기록 화면은 서로 다른 밀도와 동선을 가진다. 이들을 한 사이트 안에서 다루려면 화면을 작은 단위로 나누고, 각 화면의 책임을 명확하게 유지할 수 있어야 했다. 이 조건에는 컴포넌트 단위로 화면을 분리할 수 있는 React가 잘 맞았다.

둘째, 개발 피드백이 빨라야 했다. 1인 운영 프로젝트는 작은 수정과 방향 전환이 잦다. 문구 하나, 레이아웃 하나, 색상 하나를 바꿀 때마다 무거운 빌드 흐름을 기다리면 실험 속도가 떨어진다. 그래서 로컬에서 빠르게 확인하고 수정할 수 있는 흐름에 최적화된 Vite를 선택했다.

셋째, 브랜드 톤과 UI 실험을 빠르게 조정할 수 있어야 했다. ThreeLight Studio의 표면은 어두운 배경, 격자, 발광 색상, 터미널형 패널 같은 시각 언어를 사용한다. 스타일을 작은 단위로 유연하게 조합하여 조율할 수 있는 Tailwind CSS가 이 실험 조건에 완벽히 부응했다.

넷째, 로컬 운영 흐름은 가벼워야 했다. 혼자 운영하는 개인 사이트에서는 설치, 실행, 검증 같은 반복 작업이 무거워질수록 유지보수 비용이 커진다. Bun은 패키지 설치와 스크립트 실행을 가볍고 빠르게 처리할 수 있도록 돕는 훌륭한 툴이었다.

다섯째, 배포 결과물은 안정적이어야 했다. 이 사이트는 사용자별로 복잡한 서버 상태를 다루기보다, 방문자가 빠르게 접근할 수 있는 개인 브랜딩 사이트에 가깝다. 그래서 배포가 단순하고 첫 진입이 빠른 정적 생성(SSG)에 맞는 구조를 택했다.

정리하면, React, Vite, Tailwind CSS, Bun, SSG는 ThreeLight Studio의 영구적인 정체성이 아니라, 당시의 설계 요구 조건에 대응해 낸 최적의 정적 기술 협의점이었다.

<!-- threelight-atlas-block:remaining-cost -->

## Remaining Cost // 기술 선언으로 오해되지 않게 하기

이 결정은 ThreeLight Studio의 첫 표면을 만들었지만, 몇 가지 비용도 남겼다.

첫째, 기술 선택이 브랜드 정체성처럼 보이지 않게 해야 한다. ThreeLight는 특정 프레임워크나 라이브러리의 전유 브랜드가 아니다. 이 기술들은 현재 사이트의 조건에 맞춰 선택된 도구일 뿐이다. 앞으로 다른 실험이나 프로젝트가 들어오면, 다른 도구가 더 적합할 수 있다.

둘째, 사이트가 커질수록 기록의 경계를 관리해야 한다. 포트폴리오, 실험, 프로젝트 기록, 엔지니어링 로그가 한곳에 모이는 것은 장점이지만, 분류가 흐려지면 독자는 무엇을 어디서 읽어야 할지 알기 어려워진다. 이를 위해 선택의 이유를 사건 단위로 보관하기 위한 기록 구조 공간인 Atlas가 필요했다.

첫 번째 사건의 남은 비용은 결국 운영 방식이다. ThreeLight Studio는 기술 스택을 전시하는 장소가 아니라, 선택의 이유를 계속 기록하고 보관하는 개인 브랜딩 사이트여야 한다.
