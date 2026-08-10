---
id: "VGqm1HPM"
slug: "rendium"
type: "project"
language: "ko"
title: "Rendium — WebGPU 비선형 영상 편집 스튜디오"
summary: "배포된 서비스가 아니라 오픈소스 공개를 목표로 마무리 작업 중인 WebGPU 기반 비선형 영상 편집 연구 빌드입니다. AI 에이전트와 사람이 같은 typed intent pipeline으로 편집 명령을 실행하고, 프론트엔드 CQRS 아키텍처로 편집 상태 명령과 Canvas/WebGPU 렌더 파이프라인의 책임을 분리합니다."
createdAt: "2026-06-06T00:00:00+09:00"
updatedAt: "2026-06-18T00:00:00+09:00"
status: "active"
topics:
  - "webgpu"
  - "electron"
  - "react-typescript"
  - "cqrs-store"
  - "bun"
  - "ollama"
  - "open-source-prep"
  - "webgpu-graphics"
  - "nle-video-timeline"
  - "electron-studio"
  - "cqrs-architecture"
  - "agentic-editing"
  - "typed-intent-pipeline"
  - "open-source-release-prep"
---
배포된 서비스가 아니라 오픈소스 공개를 목표로 마무리 작업 중인 WebGPU 기반 비선형 영상 편집 연구 빌드입니다. AI 에이전트와 사람이 같은 typed intent pipeline으로 편집 명령을 실행하고, 프론트엔드 CQRS 아키텍처로 편집 상태 명령과 Canvas/WebGPU 렌더 파이프라인의 책임을 분리합니다.

**Period:** 2026.03 — PRESENT

**Status:** OPEN_SOURCE_PREP


## Overview

### [PROBLEM]

**Text:** NLE 개발 과정에서 타임라인, 다중 트랙/레이어, 실시간 캔버스 프리뷰, 인스펙터 스펙이 늘어남에 따라 상태가 고밀도로 커져 상태 오염과 렌더링 파이프라인의 안전한 수정을 위한 대책 확보가 시급했음.

### [DESIGN_ANSWER]

**Text:** CQRS 아키텍처를 프론트엔드 엔진에 역수입하여, 상태 변이(Command)와 상태 조회(Query)를 완전 분리했다. 이 구조 덕분에 AI 에이전트가 side-effect 없이 사람과 동일한 Intent 파이프라인으로 편집 액션을 실행할 수 있다.

## 왜 만들었는가

### [ORIGIN]

**Text:** 기존 NLE 툴(DaVinci Resolve, Premiere Pro 등)은 사용 경험은 훌륭하지만, 프로그래머블하지 않다. 에디터 내부 상태에 프로그래매틱하게 접근하거나, AI 에이전트가 편집 액션을 안전하게 주입할 수 있는 표준 인터페이스가 존재하지 않는다. Rendium은 "AI가 편집 세션에 참여할 수 있는 NLE를 직접 설계한다면 어떤 아키텍처여야 하는가?"라는 질문에서 출발했다.

### [CONCEPT] Agentic Editing

**Text:** Agentic Editing은 AI 에이전트가 사용자의 지시를 받아 타임라인에 레이어를 추가하고, 위치를 조정하고, 스타일을 변경하는 등의 편집 액션을 사람이 직접 조작하는 것과 동일한 경로(Intent)로 실행하는 워크플로우다. Rendium에서 AI는 편집 세션 내부에서 실시간으로 EngineIntent를 발행하는 일급 참여자가 된다.

```ts
// AI가 발행하는 Intent는 사람의 조작과 동일한 파이프라인을 통과
engineStore.executeAtomicIntentBatch([
  { type: 'ADD_LAYER', manifest: titleLayer, targetScopeId: textScopeId },
  { type: 'UPDATE_TRANSFORM', layerId: titleLayer.id, position: { x: 960, y: 540 } }
]);
```

### [MOTIVATION]

**Text:** 회사 환경에서는 검증되지 않은 저수준 GPU API나 프론트엔드 아키텍처 실험에 리소스를 배분하기 어렵다. Rendium은 WebGPU, CQRS, Agentic Editing 세 가지 실험적 가설을 동시에 검증하기 위한 개인 연구 프로젝트다. 제약 없는 설계 자유도가 핵심 동기였다.

## 기술 선택과 이유

### Agentic Editing을 위한 아키텍처 스택 설계

#### STATUS: EXPERIMENTAL_LABS

**Tags:** WebGPU-Native, CQRS-Frontend, Electron-IPC, TypeScript-Safety

### WebGPU

**Rationale:** WebGL은 CPU–GPU 동기화 오버헤드가 임계치를 넘고, Canvas 2D는 GPU 파이프라인 직접 제어가 불가능하다. 하드웨어 인코더를 활성화한 VideoEncoder와 결합해 실시간 프리뷰와 MP4 내보내기를 단일 GPU 파이프라인으로 처리하기 위해 WebGPU를 선택했다.

**Description:** WebGPU의 GPUTexture를 Compute Shader에 직접 바인딩하여 비디오 프레임을 CPU를 거치지 않고 합성한다. WebCodecsPipeline(GPUTexture → VideoEncoder → mp4-muxer) 경로가 현재 프로덕션 수준으로 구현되어 있다.

```ts
// WebCodecsPipeline: GPU 텍스처를 직접 VideoEncoder로 연결
const renderTexture = device.createTexture({
  size: [width, height],
  format: 'bgra8unorm',
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
});
this.encoder.configure({
  codec: 'avc1.640028',
  hardwareAcceleration: 'prefer-hardware',  // ← 핵심
  latencyMode: 'quality',
});
```

### Intent-Driven CQRS

**Rationale:** NLE 타임라인은 수백 개의 레이어가 얽힌 거대한 상태 기계다. 더 결정적인 이유는 AI 에이전트의 안전한 상태 주입이다. AI가 side-effect 없이 편집 액션을 실행하려면 모든 상태 변이가 타입 안전한 단일 진입점을 통과해야 한다.

**Description:** 모든 상태 변이는 engineStore.dispatchIntent(intent) 하나만 통과한다. 읽기는 getSnapshot() / subscribe()로 분리되어 절대 상태를 변경하지 않는다. AI가 레이어를 추가하는 경로는 코드 상 사람이 드래그하는 경로와 동일하다.

```ts
// Command Side: 단일 진입점
engineStore.dispatchIntent({ type: 'ADD_LAYER', manifest: layer })

// Atomic Batch: 여러 Intent를 단일 undo 스텝으로
engineStore.executeAtomicIntentBatch(intents)

// Query Side: 읽기는 절대 변경 없음
const snapshot = engineStore.getSnapshot()
engineStore.subscribe(onSnapshotChange)
```

### Electron

**Rationale:** WebGPU는 브라우저에서도 실행되지만, NLE 핵심 기능인 로컬 미디어 파일 직접 접근, OS 네이티브 파일 다이얼로그, MP4 청크 단위 스트리밍 저장은 브라우저 샌드박스 내에서 구현하기 어렵다.

**Description:** Electron IPC 채널로 Main Process와 Renderer가 통신하며, 내보내기 파이프라인에서 prepareExport → writeExportChunk → finalizeExport 시퀀스를 안정적으로 처리한다. 로컬 AI 런타임(Ollama) 연동이 네이티브 프로세스 수준에서 가능하다.

### React + TypeScript

**Rationale:** WebGPU 렌더링 루프와 React UI는 명시적 경계로 분리된다. React의 동시성 렌더러가 임의 시점에 렌더링을 중단·재개할 때 GPU 상태가 오염되지 않도록 보호해야 한다.

**Description:** React는 useSyncExternalStore를 통해 engineStore의 Snapshot만 구독하며, Canvas WebGPU 컨텍스트에 직접 접근하지 않는다. TypeScript의 EngineIntent 타입 유니온이 AI가 발행하는 Intent의 타입 안전성을 컴파일 타임에 보장한다.

## 시스템 아키텍처

### 배포 서비스가 아닌 로컬 연구 빌드의 typed intent CQRS 구조

```mermaid
flowchart TB
  subgraph inputs["입력 경계"]
    Human["사람의 UI 조작"]
    Agent["AI action"]
    Chat["사용자 채팅 요청"]
  end

  subgraph ai["AI Planning Boundary"]
    Planner["LLM Planner Phase"]
    Executor["LLM Executor Phase"]
    Map["mapActionToIntent()"]
  end

  subgraph command["Command Side"]
    Intent["EngineIntent / TransientIntent<br/>type-safe union"]
    Dispatch["engineStore.dispatchIntent(intent)"]
    Batch["executeAtomicIntentBatch()"]
    Router["IntentRouter.route(draft, intent)"]
    Validate["scope constraint validation"]
    Mutators["ManifestMutators / ProjectSettingsMutators"]
    Manifest["IProjectManifest<br/>single source of truth"]
  end

  subgraph render["Runtime / Render"]
    Patches["JSON patches"]
    Reconcile["SceneReconciler.reconcile(patches)"]
    Runtime["Runtime Scene"]
    GPU["WebGPU Canvas Preview"]
  end

  subgraph query["Query Side"]
    UI["React UI"]
    Context["AI Context Builder"]
    Snapshot["engineStore.getSnapshot()"]
  end

  Human --> Intent
  Agent --> Intent
  Chat --> Planner --> Executor --> Map --> Intent
  Intent --> Dispatch --> Batch --> Router --> Validate --> Mutators --> Manifest
  Manifest --> Patches --> Reconcile --> Runtime --> GPU
  UI --> Snapshot
  Context --> Snapshot
  Snapshot -. read only .-> Manifest
```

사용자 조작과 AI action이 동일한 EngineIntent 경계로 들어가고, query side는 snapshot만 읽도록 분리한 구조입니다.


## 핵심 구현

### CQRS EngineStore & Transaction API

#### CORE

#### ● Immer Patch + SceneReconciler 동기화

**Text:** produceWithPatches가 생성하는 JSON Patch 경로(/layers/layerId/appearance/opacity)를 런타임 Scene 객체의 레이어 업데이트로 변환하는 SceneReconciler 설계가 가장 복잡했다. 트랜잭션 롤백 시 _txInversePatches를 역순으로 결합하여 원자적으로 복원해야 했다.

#### ● 경쟁 상태(Race Condition) 방지

**Text:** React의 subscribe 알림이 Scene 동기화 도중 재진입(re-entrant)되는 경쟁 상태를 _isSynchronizingScene / _isNotifyingFromStore 플래그로 차단. dispatchTransient(60fps 드래그 프리뷰)와 dispatchIntent(영속 히스토리)의 이원 경로 분리로 히스토리 오염을 원천 차단한다.

```ts
// Transaction API — 여러 Intent를 단일 undo 스텝으로 묶음
engineStore.startTransaction()
try {
  engineStore.dispatchIntent({ type: 'ADD_LAYER', ... })
  engineStore.dispatchIntent({ type: 'UPDATE_TRANSFORM', ... })
  engineStore.commitTransaction()
} catch {
  engineStore.rollbackTransaction() // _txInversePatches 역순 복원
}

// Transient (비영속) — 드래그 중 60fps 프리뷰, 히스토리 미기록
engineStore.dispatchTransient({ type: 'PREVIEW_TRANSFORM', ... })
```

### WebCodecs Export Pipeline

#### GPU_NATIVE

#### ● GPUTexture → VideoEncoder 단일 파이프라인

**Text:** copyTextureToBuffer → VideoFrame → VideoEncoder(하드웨어 가속) → mp4-muxer 청크 스트리밍 저장. CPU 메모리를 거치지 않는 단방향 GPU 파이프라인으로 구성된다.

#### ● 44.1kHz Audio Mixer (DDA 스테핑 리샘플링)

**Text:** DDA(Digital Differential Analyzer) 알고리즘 기반 샘플 스테핑으로 44.1kHz 오디오 리샘플링을 구현. 다중 트랙 오디오를 타임코드 기준으로 정확히 믹싱하여 MP4에 인터리빙한다.

### Agentic Editing — Planner / Executor 2-phase LLM

#### AI_NATIVE

**Text:** 단일 LLM 호출로 계획과 실행을 동시에 처리하면 복잡한 타임라인 편집에서 오류율이 높아진다. Planner Phase에서 편집 계획을 생성하고, Executor Phase에서 구체적인 EngineIntent 배열로 변환하는 2단계 구조를 채택했다.

#### ● autoApplyEdits 모드

**Text:** mapActionToIntent 변환 레이어가 LLM 출력의 추상적인 action을 타입 안전한 EngineIntent로 매핑한다. targetScopeId 자동 추론으로 AI가 잘못된 scope에 레이어를 삽입하는 것을 원천 방지한다.

## 현재 상태 & 로드맵

### [PROGRESS_STATUS]

#### EngineStore / CQRS

**Percent:** 90

#### WebGPU Pipeline

**Percent:** 75

#### Timeline UI

**Percent:** 70

#### Agentic Editing

**Percent:** 65

#### Audio Mixer

**Percent:** 80

### [NEXT_TARGETS]

**Text:** 오픈소스 공개 마무리 — README, 예제 프로젝트, 라이선스, 패키지 경계, 검증 스크립트를 정리해 공개 가능한 상태로 수렴

**Text:** WebGPU Compute Shader 합성 — Fragment Shader 기반 레이어 합성을 Compute Pipeline으로 전환

**Text:** Multi-Agent 오케스트레이션 — 타임라인 분석 에이전트 + 편집 실행 에이전트 분리

**Text:** Scope-Aware UI — IntentRouter의 scope 차단을 UI 레벨 시각적 피드백으로 연결

**Text:** Scene.draw 프로파일링 — 레이어 증가에 따른 렌더 상태 스택 최적화

### [HARDEST_CHALLENGE]

**Text:** Immer Patch + SceneReconciler 동기화 문제. produceWithPatches가 생성하는 JSON Patch 경로를 런타임 Scene 객체의 레이어 업데이트로 변환하는 SceneReconciler 설계가 가장 복잡했다. 특히 트랜잭션 롤백 시 _txInversePatches를 역순으로 결합하여 원자적으로 복원해야 했고, React의 subscribe 알림이 Scene 동기화 도중 재진입(re-entrant)되는 경쟁 상태를 _isSynchronizingScene / _isNotifyingFromStore 플래그로 차단해야 했다.

**Project context:** PERSONAL_PROJECT · 2026.03 · EXPERIMENTAL_LABS
