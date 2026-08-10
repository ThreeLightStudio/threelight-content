---
id: "hDrm6tK2"
slug: "headroom-token-budget"
type: "log"
language: "en"
title: "Incident 010: Measuring Token Budget Savings After Headroom, and Clarifying What Serena Does"
summary: "Records how long logs and file outputs started burning the agent context budget, and how Headroom and Serena split the work between reducing output volume and finding the right code locations."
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
    narrative: "An operations note on splitting context-budget pressure between Headroom compression and Serena semantic code navigation for logs, diffs, and JSON-heavy agent work."
  record:
    atlasTime: "Point when the agent workflow started treating context budget as an operating metric"
    actualWork: "Checked removed tokens and compressed request counts through Headroom stats, documented Serena as the code-navigation layer, and folded seven ISSUE-023 work-session observations into this Atlas record"
    remainingCost: "The measurement campaign is closed and the cumulative observation summary lives in the Measurement Closeout block. Keep checking headroom_stats around large tasks, but record ad hoc only when needed rather than through a standing issue"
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

## Incident Log 010 // The Context Window Started Needing a Budget

At first, this looked like a small document task. Add one Atlas article, connect it to the roadmap, and pass `bun run check`.

As the work continued, the agent had to read more material: `_docs/world/README.md`, Atlas JSON, roadmap data, the document registry, build output, Vite warnings, and long search results. For a person, these are quick checks. For an LLM, they are all context tokens.

The incident question changed into this:

**Should the agent simply read more, or should it read the necessary information in smaller and more precise units?**

The tool introduced here is [chopratejas/headroom](https://github.com/chopratejas/headroom). Headroom is a context-compression layer for tool outputs, logs, files, RAG chunks, and conversation history before they enter the LLM. Its README shows 47% to 92% savings on real agent workloads, and describes the project goal as 60-95% fewer tokens.

The reliable observations from this work session are token-level stats, not cost estimates.

- Compressed requests: 66
- Tokens removed: 134,234 tokens
- Average compression: 7.3%
- Best compression: 100.0% (930 -> 0 tokens)
- Observation source: Headroom session stats in token mode

Headroom stats also print cost estimates, but this record alone does not explain which model price table, exchange-rate assumption, or cache-billing rule was used. Atlas therefore keeps the token observations as the baseline and does not treat the cost estimate as evidence.

<!-- threelight-atlas-block:headroom-token-budget-why -->

## Technical Explanation // Headroom Reduces Output Volume

Headroom was not introduced only to reduce API cost. The larger reason was to keep working memory cleaner.

In Atlas work, one check can bring back thousands of lines: repeated roadmap nodes in `roadmaps.ts`, long JSON article bodies, and build output where only a few lines matter but many surrounding lines still enter the context.

Headroom folds those outputs before they reach the model.

```text
As-Is
Large files/logs/search results -> enter context almost as-is -> signal mixes with surrounding noise

To-Be
Large files/logs/search results -> compressed summary first -> original can be retrieved when needed
```

The point is not to throw away the original. The point is to read small first while preserving a route back. Headroom does not replace judgment; it lowers the operating cost of exploration.

<!-- threelight-atlas-block:headroom-token-budget-serena -->

## Applied Insight // Serena Reduces Where We Need to Read

Serena reduces the same pressure from another direction. If Headroom reduces the token volume of output that already exists, Serena helps identify where the agent should read in the first place.

Before opening an entire file, the agent can inspect a symbol overview, find a declaration, and check references. That changes the workflow from `open everything and search by feel` to `narrow by meaning, then read`.

For this project, the roles split like this:

- RTK: reduce shell output into failure/summary-oriented results.
- Headroom: reduce token volume before large outputs enter the LLM.
- Serena: narrow code locations by symbol.

In short, Headroom folds the papers already on the desk, while Serena points to the drawer that should be opened. Together they make agent work smaller and more precise, not looser.

<!-- threelight-atlas-block:headroom-token-budget-cost -->

## Remaining Cost // Savings Cannot Be Measured Only Once

The first baseline (66 requests / 134,234 tokens / 7.3% avg) came from the session right after Incident 010 was written. ISSUE-023 collected `headroom_stats` after large tasks, and the Measurement Closeout block below summarizes that campaign.

After closing the campaign, the operating rules are:

- Check `headroom_stats` before and after large refactors, long-log investigations, and bulk document edits.
- Record cost estimates only when the model price table and billing assumptions are explicit.
- Default records use compressed requests, removed tokens, average compression, best compression, and a short work note.
- Use Serena first to narrow where to read, then use Headroom to reduce output volume.
- In Atlas records, separate official benchmark claims from session observations.

The standing measurement issue is closed, but context budget should still be recorded and compared like performance budget when needed.

<!-- threelight-atlas-block:headroom-token-budget-measurement -->

## Measurement Closeout // ISSUE-023 Cumulative Observation Summary

ISSUE-023 recorded seven Headroom token-mode observations on 2026-06-03. Each row is a session snapshot at the end of that work item, not a simple sum.

| Work | Compressed Requests | Tokens Removed | Avg Compression | Best Compression |
| --- | ---: | ---: | ---: | ---: |
| Incident 010 baseline right after writing | 66 | 134,234 | 7.3% | 100.0% |
| Session before ISSUE-023 and AGENTS temp rule | 120 | 197,259 | 4.8% | 100.0% |
| Util duplication codebase exploration | 182 | 355,781 | 10.1% | 100.0% |
| ISSUE-035 Markdown renderer integration | 327 | 680,634 | 7.1% | 100.0% |
| ISSUE-038 README and boilerplate script | 29 | 1,700 | 51.3% | 99.6% |
| ISSUE-031 benchmark registry unification | 565 | 1,610,679 | 5.9% | 100.0% |
| ISSUE-026/037 sequential extraction wave | 805 | 1,910,539 | 4.5% | 100.0% |

Patterns worth keeping:

- **As-Is (baseline):** first Atlas-writing session at 66 compressed requests, 134,234 tokens removed, 7.3% average.
- **To-Be (largest cumulative snapshot):** after the large extraction/refactor wave at 805 compressed requests, 1,910,539 tokens removed, 4.5% average.
- **Interpretation:** absolute removed tokens grew sharply on large codebase work, while average compression often stayed in the 4.5%–10.1% range. Smaller document tasks such as ISSUE-038 reached 51.3% average, so impact varies heavily by task type.
- **Cost conversion:** every row excluded cost estimates because the model price table, cache billing, and exchange-rate assumptions were not explicit enough.

ISSUE-023 is archived as COMPLETED, and this block is the closing record for the measurement campaign.
