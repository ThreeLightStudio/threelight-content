---
id: "emdvOgPl"
slug: "lab-performance-optimization"
type: "log"
language: "en"
title: "Incident 008: Dogfooding (Dog food Eating): Verifying the Studio Implementation via Our Custom Algorithm Archive"
summary: "Our architectural journey of proactively optimizing redundant computations in the Atlas archive utilizing diagnostics from our custom /lab/algorithm. Documents our decision-making boundary for preventing main thread congestion using performance profiling, and strictly blocking 100% of redundant calculations during language switching via useMemo. [Visit the Algorithm Archive](https://threelight-studio.com/lab/algorithm)"
createdAt: "2026-06-03T08:00:00+09:00"
updatedAt: "2026-06-03T08:00:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "memoization"
  - "performance"
  - "telemetry"
  - "diagnostics"
  - "optimization"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 8
    tags:
      - "Incident"
      - "Memoization"
      - "Performance"
      - "Telemetry"
      - "Diagnostics"
      - "Optimization"
    narrative: "Applying our algorithm archive diagnostic logic back to the Atlas dashboard to strip redundant cycles, establishing over-engineering lines to graft a lightweight useMemo path."
  record:
    atlasTime: "This Conversation Session / Lab Algorithm Telemetry Feedback & Proactive Memoization Stage"
    actualWork: "Optimized metadata counts in Atlas.tsx into a single unified useMemo hook, implemented and cleaned up runtime performance/memory telemetry using performance.now() and performance.memory, analyzed telemetry data to establish over-engineering boundaries, and filed issue ISSUE-019 for recommend UX/prompt improvements"
    remainingCost: "Initial calculation overhead during the very first load as archive nodes expand across all categories (such as cs-core, backend-systems), and the lack of automated thresholds to switch execution path to Web Workers"
    relatedLayers:
      - "surface"
      - "core"
  relatedDocuments: []
  appliedProjectLabels:
    - "ThreeLight Studio Core"
    - "Atlas Incident Archive"
  blocks:
    -
      id: "lab-performance-optimization-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "lab-performance-optimization-tech"
      type: "concept"
      format: "markdown"
    -
      id: "lab-performance-optimization-insight"
      type: "insight"
      format: "markdown"
    -
      id: "lab-performance-optimization-cost"
      type: "insight"
      format: "markdown"
---
<!-- threelight-atlas-block:lab-performance-optimization-narrative -->

## Incident Log 008 // Dogfooding (Dog food Eating): Verifying the Studio Implementation via Our Custom Algorithm Archive

While executing and testing the recommendation engine on our [Algorithm Benches (/lab/algorithm)](https://threelight-studio.com/lab/algorithm), a sudden question sparked. (You can read more about why we built this laboratory in [Building a New Laboratory for the AI Agent Era](https://threelight-studio.com/atlas/frontend-systems/algorithm-lab-init-Rn252lwj).) 'Recommending alternatives to foreign projects is great, but is our own studio codebase truly free of bottlenecks?' Recalling the old proverb that the beacon does not shine on its own base, we began inspecting the core client code.

<!-- threelight-atlas-block:lab-performance-optimization-tech -->

## Technical Explanation // Unified useMemo Caching & Over-Engineering Boundaries

To solve this, we first captured real-world telemetry directly within the client. By grafting high-res timing (`performance.now()`) and JS Heap allocations (`performance.memory`), we tracked calculation times and object generation offsets across state modifications.

We evaluated two heavy candidates from our catalog: `worker-task-queue` and `virtual-windowing`. However, given the current scale of 7 roadmap records, invoking dynamic Web Workers or writing viewport boundaries would represent severe **over-engineering**. The asynchronous message overhead and manual coordinate checks outweigh the footprint of a simple Javascript tick.

Instead, we wrapped the flatMap operations, count aggregations, and sort keys inside a single unified `useMemo` block, listening to the `[allRecords]` array. This ensures that when unrelated parent re-renders or language switch events trigger, the calculations are entirely bypassed, returning the cached collections in 0ms.

```mermaid
flowchart TD
  subgraph asis["AS-IS: Un-memoized Render Flow"]
    A1["Language Switch (ko/en)"]
    A2["Trigger Component Render"]
    A3["Calculate metadata counts<br/>O(N) array traverse & sort"]
    A4["Update DOM & Render View"]
    A1 --> A2 --> A3 --> A4
  end
  subgraph tobe["TO-BE: Memoized Render Flow"]
    B1["Language Switch (ko/en)"]
    B2["Trigger Component Render"]
    B3{"Is `allRecords` changed?"}
    B4["Cache Return (Bypass Calc)"]
    B5["Recalculate (0.1000ms)"]
    B6["Update DOM & Render View"]
    B1 --> B2 --> B3
    B3 -->|NO| B4 --> B6
    B3 -->|YES| B5 --> B6
  end
```

During this process, we identified four UX improvements for our recommendation deck. First, the prompt must ask whether local benchmark utilities are needed. Second, the agent must check measured statistics to verify over-engineering boundaries. Third, a 'self-contained diagnostic' option must be present to prevent chat circles. Fourth, we must clearly signal that clicking catalog URLs reveals dynamic code scopes and prompt engines. We mapped these insights into issue ISSUE-019.

<!-- threelight-atlas-block:lab-performance-optimization-insight -->

## Applied Insight // Invincible 100% Cache Hit Rate & Telemetry Contrast

By deploying local memoization boundaries, we confirmed a clean, quantitative optimization. All timing blocks were stripped from the production branch after telemetry checkouts:

■ Computation Invocation Rate During Language Switching
  - As-Is State: 3 count loops and flat merges executed on every toggle (took `0.0ms - 0.2ms`)
  - To-Be State: 1 initial calculation on load (`0.1000ms`), followed by **0 additional calculation cycles during toggling (100% computation bypass)**
  - Impact: Complete elimination of redundant CPU cycles and GC allocation offsets in the main thread

■ Recommend Engine Optimization Plan (ISSUE-019)
  - As-Is State: Hard-coded dialogue prompting users with 2 to 4 static options
  - To-Be Design (Issue Filed): Self-contained diagnostic options and telemetry-aware over-engineering guards added to design templates
  - Impact: Refined AI partnership dynamics and robust algorithm recomendation accuracy

<!-- threelight-atlas-block:lab-performance-optimization-cost -->

## Remaining Cost // Algorithm Recommendation UX and Prompt Upgrade

While client memoization delivers high efficiency, it left a recommendation UX cost to resolve:

First, coding agents needed clearer guidance to ask whether local performance-measurement setup was required before making an optimization recommendation.

Second, recommendations needed to evaluate over-engineering from AS-IS measurements, current scale, call frequency, and bottleneck location before suggesting heavier archive algorithms.

Third, the clarification flow needed a self-contained diagnostic option, and archive links needed to clearly signal that they open implementation code and agent-application prompts.

This Remaining Cost was resolved on 2026-06-03 through ISSUE-019. The recommendation prompt now includes local measurement setup checks, AS-IS based over-engineering analysis, adoption-threshold guidance, and an agent self-judgment option, while algorithm links now identify the implementation code and agent prompt viewer directly.
