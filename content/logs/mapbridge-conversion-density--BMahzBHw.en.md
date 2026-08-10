---
id: "BMahzBHw"
slug: "mapbridge-conversion-density"
type: "log"
language: "en"
title: "Incident 017: Documented the MapBridge Web Deployment, App-Release Preparation, Conversion Surface, and Mobile Density Rules"
summary: "A record of the MapBridge experiment inside Ideas Lab moving into a publicly deployed web service while preparing for app release, alongside conversion behavior and accessibility-aware mobile compact density boundaries."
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
series: threelight-studio-evolution
---
## Incident Log 017 // Compressing an Ideas Lab Map Converter into a Deployable Product Flow

This record does not introduce MapBridge as a sudden standalone product. It documents the moment when one validation target stored inside [Ideas Lab](https://threelight-studio.com/lab/ideas) moved into an actual deployment flow. The internal experiment starts at [MapBridge idea detail](https://threelight-studio.com/lab/ideas/idea-mapbridge), and the public web service is deployed at [mapbridge.threelight-studio.com](https://mapbridge.threelight-studio.com/). The next step is preparing the app release.

MapBridge starts from a simple situation: one friend sends a Naver Map link, a teammate only uses Google Maps, and Korean users may search again in KakaoMap. Passing the same place across different map apps often turns into repeated copying, searching, and resharing.

At first, this problem was explained as a text card in the Ideas list. But public deployment and app-release preparation required more than description. The screen needed to help users understand the problem, imagine the map-conversion action, and leave an email for launch updates or test invitations.

In this release, MapBridge moved into a static landing screen and public deployment context. The page centers the action of pasting a place name, address, or map text and opening it through Google Maps, Naver Map, or KakaoMap, while also placing a waitlist form and beta improvement areas nearby.

The central question was:
**'When moving an Ideas Lab experiment toward a public web service and app release, can we create a product scene concrete enough for users to understand the problem and solution on one screen?'**

## Technical Explanation // Designing Ideas Preview, Public Deployment, and Mobile Density Rules Together

The implementation was split into three layers.

First, for fast experimentation and internal Studio preview, the static landing HTML lives in `src/pages/ideas/mapbridge.html`. The React Ideas shell imports this HTML as raw content, renders it in the `/lab/ideas/idea-mapbridge` detail screen and preview flow, and records form submissions as mock waitlist metrics.

Second, the public web service is documented as deployed at [mapbridge.threelight-studio.com](https://mapbridge.threelight-studio.com/). The Atlas record links both the internal experiment path and the public deployment path so readers do not encounter MapBridge without context.

Third, because the app release is being prepared, compact density rules were documented in `_docs/research/mapbridge_mobile_typography_density_self_research.md` and `ISSUE-052`. The core rule is to avoid meaningful text under 14px while adjusting headings, body text, button labels, and result-card padding together.

## Remaining Cost // Validation Cost Between Web Deployment and App Release

The web service is already public, but before app release the screen density and input flow need stricter validation. Address detection, per-map search URL normalization, short-link resolution, mobile share-sheet integration, and failure-state guidance remain production costs.

The density rules are documented, but they have not yet moved completely into shared UI token objects. A next step is an explicit API such as `density?: 'regular' | 'compact'` that separates web and mobile responsibilities.
