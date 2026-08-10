---
id: "0XPAj4Bh"
slug: "atlas-public-id-architecture"
type: "log"
language: "en"
title: "Incident 009: Redesigning Atlas Identity So Titles, URLs, and Filenames Stop Blocking Each Other"
summary: "Records how we separated uid, publicId, slug, createdAt, and filename rules so Atlas records can grow without title, URL, and file-name collisions."
createdAt: "2026-06-03T09:00:00+09:00"
updatedAt: "2026-06-03T09:00:00+09:00"
status: "published"
date: "2026-06-03"
topics:
  - "incident"
  - "data-architecture"
  - "routing"
  - "content-management"
  - "identity"
series: "threelight-studio-evolution"
atlas:
  territory: "frontend-systems"
  roadmap:
    kind: "incident"
    status: "completed"
    difficulty: 3
    type: "Lab Note"
    order: 9
    tags:
      - "Incident"
      - "Data Architecture"
      - "Routing"
      - "Content Management"
      - "Identity"
    narrative: "A session log on dismantling the early title-as-address-and-filename model, separating internal IDs, public URL IDs, createdAt ordering, and human-readable JSON filenames for long-term Atlas operation."
  record:
    atlasTime: "Atlas Incident Archive identity system refactor point"
    actualWork: "Added uid/publicId/slug and createdAt/updatedAt to Atlas nodes, then moved URLs and JSON filenames to the slug-publicId format"
    remainingCost: "The operating cost of strengthening the writing workflow and validation so future records do not miss publicId, createdAt, or filename rules"
    relatedLayers:
      - "surface"
      - "lower"
      - "core"
  relatedDocuments:
    - "xjQyUWtT"
    - "emdvOgPl"
  appliedProjectLabels:
    - "Atlas Incident Archive"
    - "Structured JSON Content"
    - "Public ID Core Foundation"
  blocks:
    -
      id: "atlas-public-id-narrative"
      type: "narrative"
      format: "markdown"
    -
      id: "atlas-public-id-technical"
      type: "concept"
      format: "markdown"
    -
      id: "atlas-public-id-as-is-to-be"
      type: "diagram"
      format: "markdown"
    -
      id: "atlas-public-id-insight"
      type: "insight"
      format: "markdown"
    -
      id: "atlas-public-id-cost"
      type: "note"
      format: "markdown"
---
<!-- threelight-atlas-block:atlas-public-id-narrative -->

## Incident Log 009 // Separating Titles From Addresses

Atlas began with a very simple shape. An `id` naturally derived from the title became the URL, and the JSON filename used almost the same value. When the archive had only a few records, this was fast and intuitive. The issue appeared once the records began to grow.

If multiple posts cover similar themes, or if we later want to improve a title, the address and filename start moving together. A title is copy for readers, a URL is a shared address, and a filename is a storage handle for us. When those three move as one body, even a small wording change becomes a structural change.

So we started treating Atlas as a record system that must keep growing. Titles should be editable, files should remain easy to find, and internal links should stay immovable. This session was about placing that rule into real code and data.

<!-- threelight-atlas-block:atlas-public-id-technical -->

## Technical Explanation // Dividing uid, publicId, slug, and createdAt

The core of this change was not simply adding another identifier. It was dividing responsibility between values.

`uid` is the internal permanent identifier. It is the stable anchor for relationships, migrations, and history tracking. `publicId` is the 8-character public identifier exposed in URLs and filenames. We first considered a URL-safe base64-style character set, but allowing `-` inside publicId could confuse humans because `-` is also the separator. So we fixed the final alphabet to Base62: `A-Z`, `a-z`, and `0-9`.

`slug` is the human-readable address hint. The final URL node segment and JSON filename now both use `slug-publicId`. For example, this record's filename is `atlas-public-id-architecture-0XPAj4Bh.json`, and the URL uses the same node segment.

We also settled the latest-record ordering rule. `updatedAt` is useful for maintenance and wording changes, but if lists use it, a small copy edit can push an old article to the top. So `_LATEST_RECORDS` and the featured document now sort by `createdAt`, using `order` only as a tie-breaker inside the same date.

<!-- threelight-atlas-block:atlas-public-id-as-is-to-be -->

## As-Is / To-Be // Practical Example of Separating Title, URL, and Filename

Before the identity refactor, the human-readable title was too tightly coupled to addresses and file management. Changing a title could disturb URL hints, JSON filenames, and link stability decisions.

```text
As-Is
Title: Incident 009: Redesigning Atlas Identity So Titles...
URL: /atlas/frontend-systems/incident-009-title-url-file-name...
Filename: incident-009-title-url-file-name....json
Ordering: display order and creation time mixed into one order field
Problem: title edits also disturbed URLs, filenames, and stable links
```

After the refactor, each field has its own job. `uid` is the internal permanent identifier, `publicId` is the short public ID, `slug` is the human-readable URL hint, `createdAt` is the creation-time ordering key, and filenames use the `slug-publicId.json` format.

```text
To-Be
uid: 949fd335-8b2c-4ac6-bab3-1d57470409d1
publicId: 0XPAj4Bh
slug: atlas-public-id-architecture
URL: /atlas/frontend-systems/atlas-public-id-architecture-0XPAj4Bh
Filename: atlas-public-id-architecture-0XPAj4Bh.json
Ordering: createdAt for latest records, order for territory display order
Effect: title edits no longer shake internal links or public addresses
```

The point is not to show UUIDs to users. The point is to separate the short public ID from the internal tracking ID. That keeps URLs readable, filenames searchable, and internal links durable.

<!-- threelight-atlas-block:atlas-public-id-insight -->

## Applied Insight // Filenames Use slug-publicId, Not UUID

There were two main filename candidates. One was using the UUID directly, and the other was using the same `slug-publicId.json` shape as the URL node segment.

UUID filenames almost eliminate collisions, but they carry no meaning when a human searches through files. Pure slug filenames are readable, but they collide again when titles or themes overlap. `slug-publicId.json` became the balance point. A human can immediately infer what the file contains, while publicId prevents duplicate-title collisions.

This decision gives Atlas four layers. The display title can change freely, `slug` acts as the readable hint, `publicId` safely distinguishes URLs and filenames, and `uid` fixes internal relationships. Titles, URLs, filenames, and internal links no longer pull each other around.

<!-- threelight-atlas-block:atlas-public-id-cost -->

## Remaining Cost // Validation and Writing Routine

This work cleaned up the current Atlas data, but it also left clear operating costs.

First, every new record must align `uid`, `publicId`, `slug`, `createdAt`, `updatedAt`, and the JSON filename. Today, a human can generate and verify them manually, but as the archive grows, omissions become more likely.

Second, publicId must keep following the Base62 8-character rule. Because we removed `-` and `_` to avoid conflicts with URL separators, the generator and validation logic must stay aligned with that same rule.

Third, `_LATEST_RECORDS` must remain a `createdAt`-based view. Wording changes can update `updatedAt`, but the latest order visible to readers should follow the actual writing and publishing order.

A good next improvement would be a small Atlas record creation script. If entering a slug could generate uid, publicId, filename, a base JSON template, and a roadmap draft at once, the structure we settled here would become much easier to maintain.
