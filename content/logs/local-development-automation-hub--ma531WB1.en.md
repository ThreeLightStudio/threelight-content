---
id: "ma531WB1"
slug: "local-development-automation-hub"
type: "log"
language: "en"
title: "Incident 014: Built a Bun-Based Local Automation Script Hub to Eliminate Documentation Friction in AI Collaboration"
summary: "A record of building a Bun-based CLI automation toolchain to unify documenting workflows between agents and developers, covering timestamp matching, issue status synchronization, and Atlas roadmap builds."
createdAt: "2026-06-06T20:07:10+09:00"
updatedAt: "2026-06-06T20:07:10+09:00"
status: "published"
date: "2026-06-06"
topics:
  - "incident"
  - "automation"
  - "cli"
  - "bun"
  - "agent"
  - "dx"
series: threelight-studio-evolution
---
## Incident Log 014 // Providing Executable Automation Tools Instead of Documenting Guidelines

When pair programming with AI agents, the most frequent friction was not code generation itself.

Rather, trivial mistakes kept occurring during 'rule-based, tedious file manipulations'—such as aligning roadmap node order, formatting timestamps, updating issue file statuses, and matching public/private boundaries in Changelogs.

Developers wrote tighter instruction files (`AGENTS.md`, `README.md`) to prevent errors, but expanding docs backfired by bloating the text context the agent had to read, causing token consumption to skyrocket.

Our concern was clear:
**'Instead of documenting rules for agents to read, can we build an ultra-fast CLI automation toolchain that agents can execute without errors?'**

## Technical Explanation // Bun-Powered Ultra-Fast Script Hub and File Lifecycle Control

We built a command toolkit to automate all document management and release processes:

- **Document Template Boilerplater**: Automatically injects permanent unique IDs and formatted timestamps based on a schema
- **Document Change Detector**: Automatically detects edit activities on episodes and dynamically bumps updated-at timestamps
- **Roadmap Sync Manager**: Aggregates all episode data to construct unified roadmap nodes for UI rendering
- **Release Packager**: Bumps semantic versions and generates the changelog structure all at once

All of these tools were ported to run on Bun, which is significantly faster than Node.js, maximizing local linting and synchronization feedback loops.

## System Diagram // Collaborative Workflow via Script Hub

The workflow for humans and agents collaborating via the automation toolchain is as follows. It illustrates the pipeline where templates pass through scripts to merge into the final static file SoT.

```mermaid
sequenceDiagram
  autonumber
  participant A as Developer / Agent
  participant C as CLI Boilerplater
  participant D as Episodes Directory
  participant S as Sync Roadmaps Utility
  participant R as Roadmap Data & Registry
  participant Q as Quality Guard (Linter)

  A->>C: 1. Triggers document creation<br/>(episode:create)
  C->>D: 2. Generates JSON file with<br/>auto-injected ID/date
  A->>D: 3. Edits detailed content in JSON
  A->>S: 4. Triggers roadmap sync<br/>(build:atlas-roadmaps)
  D->>S: 5. Passes edited JSON source data
  S->>R: 6. Syncs aggregated roadmaps<br/>& document registries
  A->>Q: 7. Triggers unified quality check<br/>(bun run check)
  R->>Q: 8. Validates SoT file integrity and formatting
  Q-->>A: 9. Reports check verification passed
```

## Applied Insight // Controlling Processes via Tools Instead of Memorizing Rules

By introducing the automation script hub, we dramatically improved the bug rate originating from simple, repetitive document operations: reducing agent context (token) overhead for doc/issue creation by ~50%, and controlling timestamp mismatches and missing syncs to 0%.

As a result, the AI agent controls the development process by actively invoking the provided 'automation tools' rather than 'memorizing' the rules.

## Remaining Cost // Toolchain Maintenance Costs and Schema Coupling

However, higher automation introduces a maintenance cost for the toolchain itself. If the JSON format of templates or the roadmap data specification changes, the automation script tools must be updated accordingly.

The scripts themselves become a mini sub-project, requiring ongoing validation of version and Bun runtime compatibility.
