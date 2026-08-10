---
id: "VGqm1HPM"
slug: "rendium"
type: "project"
language: "en"
title: "Rendium — WebGPU Non-Linear Editing Studio"
summary: "Not a deployed service yet, but a WebGPU-powered non-linear video editing research build being finished for open-source release. Humans and AI agents execute creative edits through the same typed intent pipeline, while frontend CQRS separates edit-state commands from Canvas/WebGPU render pipelines."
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
Not a deployed service yet, but a WebGPU-powered non-linear video editing research build being finished for open-source release. Humans and AI agents execute creative edits through the same typed intent pipeline, while frontend CQRS separates edit-state commands from Canvas/WebGPU render pipelines.

**Period:** 2026.03 — PRESENT

**Status:** OPEN_SOURCE_PREP


## Overview

### [PROBLEM]

**Text:** As timeline, multi-track, element asset, preview canvas, and inspector states scaled up, state corruption and rendering synchronization became extremely complex to handle cleanly in classical React flow patterns.

### [DESIGN_ANSWER]

**Text:** By importing CQRS into the frontend engine, state mutation (Command) and state query (Query) are completely separated. This allows AI agents to execute editing actions through the same Intent pipeline a human uses — without side-effects.

## Why This Project

### [ORIGIN]

**Text:** Existing NLE tools (DaVinci Resolve, Premiere Pro, etc.) offer a great UX, but they are not programmable. There is no standard interface for programmatic access to editor state, nor a safe injection point for AI agents to apply editing actions. Rendium began with the question: "If you were designing an NLE from scratch with AI participation in mind, what architecture would that require?"

### [CONCEPT] Agentic Editing

**Text:** Agentic Editing is a workflow where an AI agent executes editing actions — adding layers, adjusting positions, changing styles — through the same Intent pipeline a human operator uses. In Rendium, the AI becomes a first-class participant that dispatches EngineIntent objects live within the editing session.

```ts
// AI가 발행하는 Intent는 사람의 조작과 동일한 파이프라인을 통과
engineStore.executeAtomicIntentBatch([
  { type: 'ADD_LAYER', manifest: titleLayer, targetScopeId: textScopeId },
  { type: 'UPDATE_TRANSFORM', layerId: titleLayer.id, position: { x: 960, y: 540 } }
]);
```

### [MOTIVATION]

**Text:** Within a company environment, it is difficult to allocate resources for unvalidated low-level GPU APIs or experimental frontend architectures. Rendium is a personal research project designed to simultaneously validate three experimental hypotheses: WebGPU rendering, CQRS on the frontend, and Agentic Editing. Unconstrained design freedom was the primary motivation.

## Technical Decisions

### Architecture Stack Designed for Agentic Editing

#### STATUS: EXPERIMENTAL_LABS

**Tags:** WebGPU-Native, CQRS-Frontend, Electron-IPC, TypeScript-Safety

### WebGPU

**Rationale:** WebGL CPU–GPU synchronization overhead exceeds acceptable thresholds in NLE render loops. Canvas 2D offers no direct GPU pipeline control. WebGPU allows GPUTexture to be bound directly to Compute Shaders, enabling video compositing without CPU roundtrips.

**Description:** WebGPU allows GPUTexture to be bound directly to Compute Shaders for video frame compositing without CPU roundtrips. The WebCodecsPipeline (GPUTexture → VideoEncoder → mp4-muxer) path is currently implemented at production level.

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

**Rationale:** The NLE timeline is a massive state machine. The more decisive reason is safe AI state injection: for an AI agent to execute editing actions without side-effects, all state mutations must pass through a single type-safe entry point.

**Description:** All mutations flow only through engineStore.dispatchIntent(intent). Reads are separated via getSnapshot() / subscribe() and never mutate state. The code path the AI uses to manipulate the timeline is identical to the path a human uses.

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

**Rationale:** While WebGPU runs in the browser, core NLE requirements — direct local media file access, native OS file dialogs, and MP4 chunk-streaming writes — are difficult to implement within browser sandboxing constraints.

**Description:** Electron provides Node.js IPC channels enabling stable prepareExport → writeExportChunk → finalizeExport sequences in the export pipeline. It also enables native process-level integration with local AI runtimes like Ollama.

### React + TypeScript

**Rationale:** The WebGPU render loop and React UI must be separated by an explicit boundary to prevent GPU state corruption when React's Concurrent Mode renderer arbitrarily pauses and resumes rendering.

**Description:** React subscribes only to the engineStore Snapshot via useSyncExternalStore and never directly accesses the Canvas WebGPU context. TypeScript ensures compile-time type safety for AI-dispatched Intents via the EngineIntent type union.

## System Architecture

### Typed intent CQRS structure for a local research build, not a deployed service

```mermaid
flowchart TB
  subgraph inputs["Input Boundary"]
    Human["Human UI gesture"]
    Agent["AI action"]
    Chat["User chat request"]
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

Human edits and AI actions enter the same EngineIntent boundary, while the query side stays read-only through snapshots.


## Key Implementations

### CQRS EngineStore & Transaction API

#### CORE

#### ● Immer Patch + SceneReconciler 동기화

**Text:** The most complex design challenge was building the SceneReconciler that translates JSON Patch paths generated by produceWithPatches (e.g., /layers/layerId/appearance/opacity) into live updates on the runtime Scene object. During rollback, _txInversePatches must be combined in reverse order for atomic restoration.

#### ● 경쟁 상태(Race Condition) 방지

**Text:** Re-entrant subscribe notifications from React during Scene synchronization are guarded by _isSynchronizingScene / _isNotifyingFromStore flags. The dual-path separation between dispatchTransient (60fps drag preview) and dispatchIntent (persisted history) completely prevents history corruption.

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

**Text:** copyTextureToBuffer → VideoFrame → VideoEncoder (hardware accelerated) → mp4-muxer chunk streaming. Configured as a unidirectional GPU pipeline without CPU memory roundtrips.

#### ● 44.1kHz Audio Mixer (DDA 스테핑 리샘플링)

**Text:** Audio resampling at 44.1kHz implemented with DDA (Digital Differential Analyzer) sample stepping. Multi-track audio is precisely mixed against timecode and interleaved into the MP4 container.

### Agentic Editing — Planner / Executor 2-phase LLM

#### AI_NATIVE

**Text:** Handling both planning and execution in a single LLM call raises error rates for complex timeline edits. A 2-phase structure was adopted: Planner Phase generates the editing plan, Executor Phase converts it into concrete EngineIntent arrays.

#### ● autoApplyEdits 모드

**Text:** The mapActionToIntent translation layer maps abstract LLM output actions to type-safe EngineIntents. Automatic targetScopeId inference prevents AI from inserting layers into the wrong scope.

## Current Status & Roadmap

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

**Text:** Open-source release hardening — finalize README, example project, license, package boundaries, and verification scripts before publication

**Text:** WebGPU Compute Shader Compositing — migrate layer compositing from Fragment to Compute Pipeline

**Text:** Multi-Agent Orchestration — separate timeline analysis agent and edit execution agent

**Text:** Scope-Aware UI Feedback — surface IntentRouter scope blocking as visual UI feedback

**Text:** Scene.draw Profiling — optimize render state stack cost as layer count grows

### [HARDEST_CHALLENGE]

**Text:** Immer Patch + SceneReconciler synchronization. The most complex design challenge was building the SceneReconciler that translates JSON Patch paths into live Scene object updates. Particularly difficult: during transaction rollback, _txInversePatches must be combined in reverse order for atomic restoration, and re-entrant subscribe notifications from React during Scene synchronization had to be guarded by _isSynchronizingScene / _isNotifyingFromStore flags.

**Project context:** PERSONAL_PROJECT · 2026.03 · EXPERIMENTAL_LABS
