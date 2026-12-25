# 綦彩版韵 · 创新创业大赛决赛路演项目介绍书

> Project: Qicai Banyun — Digital Experience Platform for Qijiang Farmer Printmaking (Chongqing Intangible Cultural Heritage)
>
> Stage: Innovation & Entrepreneurship Competition · Final Roadshow
>
> Version: v1.0  ·  Date: 2026-08-25
>
> Source of all printmaking facts: Local knowledge base (`綦江农民版画知识库.md`, 15 entries), cross-referenced with Baidu Baike, Chongqing Qijiang District People's Government portal, Qijiang Farmer Printmaking Academy, and People's Daily citations.

---

## Table of Contents

1. [Policy Interpretation](#1-policy-interpretation)
2. [Pain-point Analysis](#2-pain-point-analysis)
3. [Project Background](#3-project-background)
4. [Project Overview](#4-project-overview)
5. [Technical Innovation](#5-technical-innovation)
6. [Team Collaboration](#6-team-collaboration)
7. [Commercial Value](#7-commercial-value)
8. [Development Plan](#8-development-plan)

---

## 1. Policy Interpretation

### 1.1 National Strategic Alignment

Our project directly responds to four streams of national policy on intangible cultural heritage (ICH) digitalization, rural revitalization, and cultural confidence.

**A. Creative Transformation & Innovative Development of Fine Traditional Culture**

The 14th Five-Year Plan for Cultural Development (2021–2025) explicitly calls for "坚持创造性转化、创新性发展" (adhering to creative transformation and innovative development) of fine traditional Chinese culture. Shandong University Professor Liu Yan emphasized in a research interview that Qijiang farmer printmaking "must persist in creative transformation and innovative development, cultivate surging endogenous driving force, and avoid outdated themes or becoming rootless wood" (source: People's Daily, knowledge-base entry qjq-015). Our platform enacts this directive by transforming static heritage into a participatory digital experience — users do not merely view prints, they draw, carve, ink, and print their own.

**B. ICH Digitalization & "Two Creative" Policy**

The Ministry of Culture and Tourism's *Opinions on Promoting the Digital Transformation of Traditional Culture* (2022) requires "promoting the creative transformation of ICH resources into digital cultural products." Qijiang farmer printmaking was included in the Chongqing Municipal ICH List and, since 2003, has been designated as an official Chongqing external cultural exchange gift (knowledge-base entry qjq-015). Our platform converts this offline-only heritage into a browser-accessible digital ecosystem, fulfilling the "digital archive + creative experience" mandate.

**C. Rural Revitalization through Cultural Industry**

The 2025 Qijiang Farmer Printmaking Art Season and "Hemei Countryside Farmer Painting Premium Exhibition" (September 26, 2025, 130 premium works) culminated in the "Picture Rural Revival, Ink Enrich Countryside" farmer-painting auction on September 28 — an online-and-offline synchronized trade event that "uses the power of art to boost rural economic development" (knowledge-base entry qjq-014). This validates the policy thesis that cultural assets can directly drive rural income. Our platform's e-commerce and customization modules operationalize this insight.

**D. Chongqing "Cultural Strong City" Strategy**

Chongqing's 14th Five-Year Plan positions cultural industry as a pillar. The Qijiang Farmer Printmaking Academy (2825 m², 4-story building, RMB 3.5M investment, opened August 2006) was rated a National AAA Scenic Spot in 2012, and the Qijiang Farmer Printmaking Industry Development Co., Ltd. was named a "National Cultural Industry Demonstration Base" by the Ministry of Culture in May 2006 (knowledge-base entry qjq-006). The local government has thus already invested in the cultural infrastructure our platform digitizes and amplifies.

### 1.2 Policy Dividend Mapping

| Policy Lever | Article / Source | Our Module Response |
|---|---|---|
| ICH digital archiving | MoC 2022 Opinions | `gallery.js` 3D digital exhibition hall + artwork archive |
| ICH creative product development | State Council 2021 Rural Revitalization Plan | `shop.js` marketplace + `customize.js` personalized print orders |
| ICH education in schools | MoE "ICH on Campus" directive | `quiz.js` knowledge arena (4 tracks) + `guide.js` digital tutor "Caicai" |
| Cultural tourism integration | MoCT 2023 Cultural-Tourism Deep Integration Notice | `heritage.js` inheritor portraits + workshop experience |
| Digital cultural consumption | National Plan for Cultural Reform & Development | `studio.js` immersive 5-step printmaking workshop |
| External cultural exchange | Chongqing ICH external gift policy (since 2003) | Bilingual (zh/en) i18n for cross-cultural visitors |

### 1.3 Competitive Window

Qijiang farmer printmaking is at a unique inflection point: it has accumulated 1,500+ works in institutional collections (700+ at China Art Museum alone), 80+ national awards, exhibitions in 40+ countries (knowledge-base entry qjq-007), yet lacks a unified digital experience platform. The 2025 auction success proves market demand; what is missing is a scalable, replicable digital delivery channel. Our project closes that gap.

---

## 2. Pain-point Analysis

Through desk research on the 15-entry local knowledge base and review of the Qijiang Farmer Printmaking Academy's current operations, we identified six concrete pain points across the heritage supply chain.

### 2.1 Pain-point Map

```mermaid
flowchart TB
  subgraph Creation["Creation End"]
    P1[P1 Aging inheritors<br/>few young successors]
    P2[P2 Geographic concentration<br/>only in Qijiang]
  end
  subgraph Transmission["Transmission End"]
    P3[P3 Static exhibitions cannot convey<br/>knife-and-print process]
    P4[P4 Public confusion over 阴刻/阳刻<br/>and color-printing techniques]
  end
  subgraph Market["Market End"]
    P5[P5 50+ series of derivatives<br/>lack unified digital storefront]
    P6[P6 Schools in 104 institutions<br/>lack interactive teaching tools]
  end
  P1 --> S[Solution<br/>綦彩版韵 Platform]
  P2 --> S
  P3 --> S
  P4 --> S
  P5 --> S
  P6 --> S
```

### 2.2 Detailed Pain-points

**P1 — Aging inheritors, fragile succession pipeline**

The first generation of printmakers is aging. The founding figure Gui Huanyong was 14 years old when, in 1983, he "woke at midnight, flashlight in hand, and hiked over twenty li of mountain roads to attend the creation class" (knowledge-base entry qjq-005). Today, the new academy dean Liu Yue — a post-1980s Sichuan Fine Arts Institute printmaking graduate — represents a generational handover (qjq-009), but the wider pipeline remains thin: across the whole district there are "over 1,000 creators, just over 100 backbone creators, 238 association members, and around 50 backbone authors" (qjq-009). The pool of active masters is small relative to national demand.

**P2 — Geographic concentration limits access**

The physical printmaking experience is bound to Qijiang District, Chongqing. The Dongxi Ancient Town creative base, Gujian Mountain Printmaking Art Village, Shangchang Village farmer studios, and Hengshan Guiyuan Town printmaking pavilion (qjq-013) all serve only in-person visitors. A student in Beijing, Shanghai, or abroad cannot experience the knife-on-wood tactility without travelling. Heritage that cannot travel is heritage at risk.

**P3 — Static exhibitions cannot convey process**

The Qijiang Art Museum's first-floor art gallery and second-floor premium gallery display finished works, but the soul of farmer printmaking lies in the five-step process — "draw line draft → carve block → roller inking → rub print → finalize" (qjq-012). A visitor sees the printed result but never feels "knife-flavor" (刀味十足) of the carving or the "press harder, deeper color" feedback of rubbing. Photos and text captions cannot transmit embodied knowledge.

**P4 — Public confusion over core techniques**

The most fundamental techniques — 阴刻 (yin-engraving, carve away the line to leave negative space) versus 阳刻 (yang-engraving, carve away the block to leave the line) and "multi-color powder printing" (多色粉印) — are unfamiliar to most visitors (qjq-011, qjq-012). Even art students confuse the two. Without interactive demonstration, the cultural value is lost in jargon.

**P5 — Fragmented derivative market**

The industry has already developed "over 50 series and more than 200 derivative products, covering stationery, home goods, cushions, silk scarves, bookmarks, etc., and cross-disciplinary packaging design for Chongqing local specialty goods" (qjq-013). Yet these products are scattered across offline museum shops, local markets, and fragmented e-commerce listings. There is no unified storefront that pairs the artwork with its cultural context (artist story, technique explanation, historical background).

**P6 — Schools lack interactive teaching tools**

Qijiang has already "opened printmaking classes in primary, middle, and high schools, extending popularization to 21 street-town comprehensive cultural service centers and 104 primary and secondary schools, with over 30,000 student works created annually and tens of thousands of students trained each year" (qjq-010). However, the teaching relies on physical materials (woodblocks, knives, ink) — costly, slow, and risky for younger children. A safe, digital-first interactive teaching tool is missing.

### 2.3 Why Existing Solutions Fall Short

| Existing Approach | Limitation |
|---|---|
| Physical museum visit | Geographic + time-bound; cannot scale |
| Documentary video | Passive; no embodied practice; one-way |
| Generic ICH apps (e.g., 大遗产, 中国非遗) | Countrywide scope, shallow per-ICH coverage; no Qijiang-specific knowledge base |
| VR museum tours | Expensive hardware; no creation experience |
| Existing printmaking tutorial apps | Generic technique focus, no Qijiang cultural context or inheritor stories |

Our differentiator: a **single platform that fuses authoritative Qijiang-specific knowledge retrieval, immersive creation simulation, and personalized derivative ordering** — closed-loop from cognition → experience → consumption.

---

## 3. Project Background

### 3.1 The Heritage: Qijiang Farmer Printmaking

All facts below are drawn verbatim or paraphrased without semantic drift from the 15-entry local knowledge base.

**Origin and lineages.** Qijiang farmer printmaking is a folk woodcut art that "originated in the Ming and Qing dynasties in the Qijiang area of Chongqing, where pictures are first carved on wooden boards and then hand-rubbed into prints" (qjq-001). Its artistic roots reach back further: "over 2,000 years ago, in the Spring and Autumn era, the southwestern border state of Ba was still in slave society; by the Han dynasty, Qijiang had entered feudal society, and the change in production relations spurred productivity" (qjq-004). The region's "1,800+ cliff tombs, most of which bear images" (qjq-004) — including the M5 tomb of the Qikongzi Cliff Tomb cluster, whose *yin-engraved* patterns "prove that as early as 1,800 years ago, printmaking modes appeared on stone walls" (qjq-004) — supplied the most ancient artistic source. By the Ming and Qing, "woodblock prints appeared on the beams of most temples, guild halls, and merchant buildings in Qijiang, using half-relief concave-convex knife technique" (qjq-004).

**Geographic and cultural soil.** "Qijiang District is located in southern Chongqing, with beautiful mountains and rivers and profound historical and cultural accumulation. Over twenty ethnic groups live together here, and folk customs carry strong ethnic and regional character. Traditional folk arts include blue-and-white printed cloth, tie-dye, batik, wood carving, wood-block New Year pictures, stone carving, paper-cutting, cross-stitch, and embroidery" (qjq-002). This plural ethnic culture birthed the "folk-yancai" (民间艳彩, "folk vivid-color") aesthetic — bold red-and-green contrast that "matches the hot and forthright aesthetic of the Ba-Yu people" (qjq-003).

**Modern rise (1983–1988).** "In 1983, farmer printmaking rose in Qijiang. Sanjiang, Shijiao, and other townships established creation classes. In October 1983, Li Yili and others led Qijiang farmer printmakers to Beijing and visited China Artists Association Vice Chairman Hua Junwu" (qjq-005). "In January 1984, the exhibition was grandly held at the China Art Museum in Beijing, causing a sensation, and subsequently exhibited in 18 domestic cities and 14 countries and regions including Japan, the US, the UK, Canada, and Norway. In 1985, the Sichuan Provincial Department of Culture, the Provincial Artists Association, and the Chongqing Municipal Government jointly granted the title 'Farmer Printmaking Hometown.' In 1988, the Ministry of Culture officially named it 'China Modern Folk Painting Hometown,' and the Japan-China Art Research Society specially presented three golden cups" (qjq-005).

**Honors and reach.** As of the latest count: "1,500+ works collected by the China Art Museum, provincial museums, Chinese embassies abroad, and foreign art museums, of which 700+ are held by the China Art Museum alone; 80+ works have won national-level awards, and nearly 100 have won provincial/ministerial awards. Exhibitions have toured 40+ countries and regions including the US, Japan, the UK, France, Canada, and Norway, with over 1,000 exhibited works in total" (qjq-007). International critics have called it "China's original-ecology painting school" (US art circles) and "the Picasso and Matisse of the East" (French diplomat Novenna, 2004 Toulouse exhibition) (qjq-008).

**Craftsmanship.** The signature process is "multi-color powder printing — one block per color, layered over-printing" (qjq-012). The five canonical steps are: (1) draw the line draft on the wooden board, reversed if text is involved; (2) carve the block using either 阴刻 (carve away the line, leaving negative space) or 阳刻 (carve away the block, leaving the line); (3) roll ink for large color areas with a roller, supplement fine details with a brush; (4) press repeatedly at the same spot to deepen coloration; (5) lay paper over the block and rub-print — greater pressure yields deeper color, on choice of black, red, white, or cream-colored card stock (qjq-011, qjq-012). The knife technique "inherits the knife-flavor of wood carving and the line-strength of stone carving, full of knife-character" (qjq-011).

**Institutional infrastructure.** The Qijiang Farmer Printmaking Academy (full name: Chongqing Qijiang District Art Museum), located at No. 1 Tianxing Avenue, Wenlong Subdistrict, occupies 4.17 mu (≈2,783 m²), with a 2,825 m² four-story building invested at RMB 3.5M. Construction began June 2005 and was inaugurated August 2006. Functional layout: first floor art gallery, second floor premium gallery, third floor artist studios, fourth floor training classrooms. Internal structure: office, creation department, logistics, collection, and exhibition departments. Rated National AAA Scenic Spot in March 2012 (qjq-006).

**Contemporary momentum (2024–2026).** "In 2024, the Qijiang District Art Museum curated the 'Knife Trace Art Charm: Meng Chuanping Printmaking Works Exhibition,' showing 75 of his works. In 2025, the National Hemei Countryside Farmer Painting Premium Exhibition gathered 130 premium works from over 30 painting hometowns nationwide, with an academic seminar. On September 28, 2025, the 'Picture Rural Revival' farmer-painting auction was held online and offline simultaneously. In early 2026, the Year-of-the-Horse themed prints were released with ICH benefit-the-people experience activities. Themes have expanded from traditional rural life to new subjects such as new rural construction, livestream e-commerce, and urbanization scenes" (qjq-014).

### 3.2 The Gap: A Digital Experience Layer Is Missing

Despite this rich heritage and mature physical infrastructure, no dedicated digital platform exists that:

1. Offers an authoritative Qijiang-specific knowledge base (the 15-entry local KB is research-compiled, not yet productized);
2. Lets users experience the full five-step creation process interactively in a browser;
3. Provides a personalized customization-to-order pipeline for derivative products;
4. Connects the digital experience to the physical museum, schools, and creative bases.

The 綦彩版韵 project was initiated to close exactly this gap.

---

## 4. Project Overview

### 4.1 Project Identity

**Project Name**: 綦彩版韵 (Qicai Banyun — "Brocade-Hued Print Charm")

**Tagline**: "One Block, One World; One Print, One Universe" (一版一世界，一印一乾坤) — drawn from the home-page hero copy, which itself echoes the knowledge-base poetic opening "在重庆綦江的木板上，农民用刀刻下生活" (qjq-001).

**Positioning**: A browser-native, zero-backend digital experience platform for Qijiang farmer printmaking ICH — covering cognition, experience, creation, and consumption in a single closed loop.

**Platform Form**: A hash-routed Single-Page Application built with native ES Modules, served as static files. No framework runtime (React/Vue) — only the `model-viewer` Web Component for 3D scenes. Runs in any modern browser (Chrome ≥90 / Edge ≥90 / Firefox ≥88 / Safari ≥14), including tablets commonly used in classrooms.

### 4.2 The Five Core Experiences

Our platform is structured around the mnemonic "see prints, know craftsmen, learn craft, make works, ask digital human" (看版画、识匠人、学工艺、做作品、问数字人) — the five verbs that define the user journey.

```mermaid
flowchart LR
  See[See Prints<br/>数字展厅<br/>gallery.js] --> Know[Know Craftsmen<br/>传承画像<br/>heritage.js]
  Know --> Learn[Learn Craft<br/>天工开物<br/>home.js]
  Learn --> Make[Make Works<br/>版画工坊<br/>studio.js]
  Make --> Ask[Ask Digital Human<br/>数字人导览<br/>guide.js]
  Ask -.问答驱动.-> See
```

### 4.3 Ten Core Modules (23 Routes)

| # | Module | Route | Function |
|---|---|---|---|
| 1 | Home / Digital Museum | `#/` | Hero, printmaking five veins, collection highlights, Creation-of-Nature knowledge cards |
| 2 | Digital Gallery | `#/gallery` | 3D immersive rotating frame, auto-play, fullscreen, fallback to HD image |
| 3 | Artwork Archive | `#/gallery/:id` | Full metadata: year, category, material, size, technique, artist, background, pattern, culture, source |
| 4 | Print Workshop | `#/studio` | Five-step pipeline: line-draft / carve / ink / rub-print / finalize, with Web Audio sound synthesis |
| 5 | Heritage Portraits | `#/heritage` | Inheritor profiles: Li Yili, Gui Huanyong, Li Chengzhi, Meng Chuanping, Huang Yuanyuan, Liu Yue, etc. |
| 6 | Quiz Arena | `#/quiz` `#/quiz/:levelId` `#/quiz/certificates` `#/quiz/certificate/:id` | Knowledge competition across multiple tracks, certificate generation |
| 7 | Digital Tutor "Caicai" | `#/guide` | Conversational Q&A with three-tier knowledge retrieval + Web Speech API voice broadcast |
| 8 | Cultural Marketplace | `#/shop` `#/shop/:id` `#/shop/cart` `#/shop/checkout` `#/shop/success/:orderId` | Product browsing, favorites, cart, checkout, order success |
| 9 | Custom Print Orders | `#/customize` | Three-step customization: choose → edit layers → confirm order (with 120×120 thumbnail) |
| 10 | Personal Space | `#/account` | My works, certificates, orders, custom orders, favorites, knowledge cards, feedback |

Auxiliary routes: `#/support` (help & feedback), `#/privacy` and `#/terms` (legal), `#/admin` (management backend).

### 4.4 Authoritative Knowledge Base

The platform's Q&A engine is powered by a structured 15-entry local knowledge base covering: overview, geographic culture, artistic features, history (origin + modern rise), institutions, honors, evaluations, inheritors, education, craft (carving + color-printing), industry, contemporary developments, and cultural significance. Each entry contains: `id`, `category`, `keywords[]`, `questions[]`, `poeticOpening`, `facts[]`, `source`. All facts are sourced from Baidu Baike, Qijiang District People's Government portal, Qijiang Farmer Printmaking Academy, and People's Daily — never AI-generated. The retrieval engine's hard constraint: answers must strictly reassemble knowledge-base text; no AI paraphrasing is permitted.

### 4.5 Three User Personas

- **P1 — Cultural Tourist**: Plans a trip to Qijiang, wants to preview the museum experience and understand the craft before visiting. Uses Gallery, Heritage, and Caicai Q&A.
- **P2 — Student & Teacher**: Primary/middle/high school classroom scenario. Uses the five-step Workshop as a safe, no-mess teaching tool, reinforced by Quiz Arena.
- **P3 — Cultural Consumer**: Wants to own a derivative product, possibly personalized. Uses Marketplace and Customize modules, completes purchase in Checkout.

### 4.6 Architecture at a Glance

Zero-build native ES Modules + Hash routing + localStorage persistence. No backend service — all state (profile, works, certificates, favorites, cart, orders, knowledge cards, feedback, browse history) is stored locally under the `qcy_archive_v1` key with version control and corruption isolation. Images are dynamically generated via the Trae IDE text-to-image API (English prompts, SDXL-style) to avoid copyright risk — a hard project constraint given the absence of public-domain inheritor photos and collection materials.

---

## 5. Technical Innovation

### 5.1 Innovation Summary

Our core innovations span four dimensions: knowledge retrieval, embodied interaction, browser-native engineering, and content integrity.

```mermaid
graph TB
  subgraph Innovation["Technical Innovation Dimensions"]
    K[1 Knowledge Retrieval<br/>Three-tier engine + zero-AI-paraphrase]
    E[2 Embodied Interaction<br/>Canvas layer editor + Web Speech tutor]
    B[3 Browser-Native Engineering<br/>Zero-build ESM + localStorage state]
    C[4 Content Integrity<br/>AI image generation + SVG icon system]
  end
  K --> R1[15-entry authoritative KB<br/>confidence scoring]
  E --> R2[8-direction resize + golden rotation handle<br/>5-step workshop with Web Audio]
  B --> R3[Lazy-loaded 23 routes<br/>version-controlled storage]
  C --> R4[Copyright-safe imagery<br/>zero-emoji design system]
```

### 5.2 Innovation 1 — Three-Tier Knowledge Retrieval Engine

The digital tutor "Caicai" is powered by a custom three-tier retrieval algorithm (see `knowledge.js`):

**Tier 1 — Hard Match (Preset Q&A Map)**: A `PRESET_MATCH` Map is pre-built from all `questions[]` fields of the 15 entries. If the user's input (lowercased, trimmed) exactly matches a preset question, the engine returns `confidence = 1` immediately — O(1) lookup, ideal for high-frequency queries like "什么是綦江农民版画" or "阴刻和阳刻的区别".

**Tier 2 — Intelligent Scoring** (`calculateRelevance`):

| Match Type | Score | Rationale |
|---|---|---|
| `questions[]` exact match | +15 | Authoritative intent |
| `questions[]` contains match (query ≥ 4 chars) | +10 | Strong intent |
| `keywords[]` substring match | +7 / occurrence | Single hit clears 0.3 threshold |
| Tokenized fuzzy match (token ≥ 2 chars) | +2 / occurrence | Synonym handling |
| `category` substring match | +1 | Topic boost |

Final `confidence = min(best.score / 20, 1)`.

**Tier 3 — Boundary Fallback**: Two triggered fallbacks:
- Input < 3 characters (after punctuation removal) → fixed reply: "请再多说一点，彩彩才能更好地帮你。"
- `confidence < 0.3` → fixed reply: "此问题出我所学，容我日后请教师父。" + 2 recommended questions drawn from `allResults.slice(0,2).questions[0]`.

**Zero-AI-Paraphrase Constraint** (hard project rule): The answer is strictly assembled as `[poeticOpening] + [facts...] + "彩彩 据[source]作答"`, using knowledge-base original text verbatim. This guarantees cultural accuracy and prevents hallucination — a critical requirement for an ICH platform. A `boldTerms(text)` helper automatically wraps KEY_TERMS (阴刻, 阳刻, 多色粉印, etc.) in `<strong>` tags, in descending length order to prevent short terms from "eating" long ones.

### 5.3 Innovation 2 — Embodied Interaction

**A. Canvas 2D Layer Editor for Customization**

The `customize.js` module implements a full layer-based print-customization editor in pure Canvas 2D — no Photoshop-like library dependency. Key technical achievements:

- **8-direction resize handles**: Each layer has 8 handles (corners + edge midpoints) enabling independent `scaleX` / `scaleY` adjustment, with `clamp()` bounds to prevent inversion.
- **Golden rotation handle**: A dedicated rotation handle at the outer top-left corner, using `Math.atan2(pointer.y - cy, pointer.x - cx)` to compute the start angle on `pointerdown`, then `(startLayerRotation + delta) % 360` normalized on `pointermove` — real-time rotation without modal dialogs.
- **State machine**: `idle → dragging | resizing | rotating → idle`, with `requestAnimationFrame` deduplication via `rafId` to coalesce multiple pointer events per frame.
- **CORS-safe export**: `exportComposite()` re-loads the template image with `crossOrigin="anonymous"` into a clean canvas, swaps it temporarily for the cached instance, re-renders, and calls `toDataURL("image/png")` — bypassing the tainted-canvas restriction.
- **120×120 thumbnail generation**: `make120Thumb(srcDataUrl)` simulates `object-fit: cover` by computing aspect ratio and deriving a centered square crop region, drawn onto a 120×120 canvas with `#FAF3E8` paper-colored fill as fallback background.
- **Layer-retry watchdog**: `_layerRetryGuard` counter prevents infinite retry loops when template switching causes image-load races — a defensive pattern learned from real bug fixing.

**B. Five-Step Print Workshop with Web Audio Synthesis**

The `studio.js` module simulates the canonical printmaking process (knowledge-base qjq-012) entirely in-browser:

| Step | Browser API | Embodied Feedback |
|---|---|---|
| 1. Draw line draft | Canvas 2D `pointermove` stroke | Web Audio: pencil rustling (沙沙声) |
| 2. Carve block | Canvas 2D + 阴刻/阳刻 mode toggle | Web Audio: knife scraping wood (刻刀划木板声) |
| 3. Roller inking | Canvas 2D coverage + color picker | Web Audio: roller inking sound (滚轮上墨声) |
| 4. Rub-print | Canvas 2D pressure model | Web Audio: rubbing pressure sound (拓印按压声) |
| 5. Finalize | Composite + scoring | — |

**Process-progression hard constraint** (project rule): Each step requires at least one operation (e.g., ≥1 brush stroke in line draft, ≥1 knife cut in carving) to unlock the next step — directly mirroring the physical craft.

**C. Digital Tutor "Caicai" with Web Speech API**

The `SpeechMgr` singleton in `guide.js` implements:

- **Voice selection**: Priority regex `/female|xiaoxiao|xiaoyi|xiaohan|xiaorou|tingting|yaoyao/i` over `lang.includes("zh")` voices, preferring female Mandarin voices (matching the persona of a young female folk-art apprentice).
- **Engine warmup**: Listens to `speechSynthesis.onvoiceschanged` (Chrome async voice loading) + emits a short silent utterance before the real one, solving the well-known "first-character swallow" bug.
- **State machine**: `idle → speaking → paused → speaking → ended`, with `play / pause / resume / stop / setVolume` API.
- **Boundary callback**: `onboundary` event drives optional mouth-shape sync (morph targets if available, else head-nod + eye-blink fallback).
- **Silent degradation**: If `speechSynthesis` is unsupported, the voice control bar is hidden — text rendering is unaffected.
- **Voice control bar**: Dark-ink `#2E241E` background, 8px radius; ochre `#B76E2E` round play/pause button, dark-brown `#7B4A2C` square stop button, volume slider defaulting to 80%.
- **Speech text pre-processing**: `prepareSpeechText` includes only the poetic opening + factual key points, filtering out citations, source marks, `<strong>` tags, emojis, and formatting symbols — keeping the spoken stream clean and concise.

### 5.4 Innovation 3 — Browser-Native Engineering

**A. Zero-build ES Modules with `?v=N` cache-busting**

No bundler, no transpiler. The browser loads `main.js` as `<script type="module">`, which dynamically imports page modules on demand via `define(path, () => import("./pages/xxx.js?v=N"))`. Cache invalidation is achieved by manually incrementing the `?v=N` query string in `main.js` and `index.html`. Trade-off accepted: simpler debugging and instant deployability at the cost of slightly higher first-screen module fetches.

**B. Hash Router with Lifecycle Hooks**

`router.js` implements:
- Route parameter extraction (`:id`, `:levelId`) via segment-by-segment matching.
- Immersive route whitelist (`/admin`, `/gallery`, `/studio`, `/guide`) that hides the global header/footer.
- Cleanup lifecycle: a page module may return a `Node` with `_cleanup()` method, or a `function` directly, which is invoked before the next route renders — preventing memory leaks from event listeners, timers, and IntersectionObservers.
- Error boundary: `try/catch` around `await mod.default(params, mainEl)` renders a friendly "页面加载失败" card with a reload button.

**C. Versioned localStorage with Corruption Isolation**

`store.js` uses key `qcy_archive_v1` (version 1), with a `migrate(state)` hook reserved for future schema changes. The `validate(state)` function fills missing fields with defaults. On parse failure, the corrupted raw string is renamed to `qcy_archive_v1_broken_<timestamp>` and isolated — the user gets a clean default state, never a broken experience. A pub-sub `Set<listeners>` notifies subscribers on every persist.

### 5.5 Innovation 4 — Content Integrity

**A. AI Dynamic Image Generation (copyright-safe)**

A hard project constraint: no local image folders; all images use AI dynamic generation via the Trae IDE API. The `IMG(prompt, size)` helper in `data.js` constructs URLs of the form `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt={url-encoded-prompt}&image_size={square_hd|square|portrait_4_3|portrait_16_9|landscape_4_3|landscape_16_9}`. This was chosen to avoid copyright risks when no public-domain images are available for real inheritor portraits and collection materials. `img` elements include `onerror` handlers that fall back to a `#FAF3E8` paper-colored placeholder background and transfer `alt` text to `aria-label`.

**B. SVG Thin-Line Icon System (zero-emoji)**

All icons are inline SVG with `viewBox="0 0 24 24"`, `stroke-width="1.4"`, `fill="none"`, `stroke="currentColor"`, centralized in `ui.js` (ICON_CART, ICON_STAR, ICON_HEART, ICON_CLOSE, ICON_SEARCH, etc.). This ensures crisp rendering at any DPI, theme-ability via `currentColor`, and zero dependency on emoji fonts that may render differently across browsers — a critical consistency requirement for a cultural platform.

**C. Bilingual i18n with Cultural Fidelity**

A lightweight i18n implementation (no external library) maintains `I18N.zh` and `I18N.en` dictionaries, persisted under `localStorage.qcy_lang`. `i18n.t(key, vars)` supports `{name}` variable substitution. Language switch re-renders the shell (header/footer) and triggers a router re-render, so every page updates in place. English translations prioritize cultural fidelity — terms like 阴刻 / 阳刻 are rendered as "yin-engraving (negative-space carving)" / "yang-engraving (relief-line carving)" with the original term preserved, not flattened to generic "engraving techniques."

### 5.6 Technical Innovation Summary Table

| # | Innovation | Constraint Solved | Source File |
|---|---|---|---|
| 1 | Three-tier retrieval + zero-paraphrase | ICH accuracy & anti-hallucination | [knowledge.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/knowledge.js) |
| 2 | Canvas layer editor with 8-dir resize + rotation | Personalized customization without Photoshop | [customize.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/pages/customize.js) |
| 3 | Five-step workshop with Web Audio | Embodied craft teaching without physical materials | [studio.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/pages/studio.js) |
| 4 | Web Speech tutor with warmup + silent degradation | Accessible voice interaction across browsers | [guide.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/pages/guide.js) |
| 5 | Zero-build ESM + versioned storage | Instant deployment + state integrity | [main.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/main.js) / [store.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/store.js) |
| 6 | AI dynamic image generation | Copyright-safe heritage imagery | [data.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/data.js) |
| 7 | SVG thin-line icon system (zero-emoji) | Cross-browser cultural visual consistency | [ui.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/ui.js) |
| 8 | Bilingual i18n with cultural fidelity | International cultural exchange (policy directive) | [i18n.js](file:///d:/develop/2026%20%E7%BD%91%E9%A1%B5%E8%AE%BE%E8%AE%A1/2%E3%80%81%E7%B6%A6%E5%BD%A9%E7%89%88%E9%9F%B5/js/i18n.js) |

---

## 6. Team Collaboration

### 6.1 Team Composition

Our team combines product design, full-stack engineering, cultural research, and business development — sized for an MVP-stage competition project, with clear role ownership matching the modular architecture.

```mermaid
graph TB
  subgraph Team["Core Team"]
    PM[Product Lead<br/>Product strategy<br/>Roadshow narrative]
    FE[Frontend Engineer<br/>10 modules implementation<br/>Browser APIs]
    UX[UX/UI Designer<br/>Design system<br/>SVG icon library]
    CR[ICH Content Researcher<br/>15-entry knowledge base<br/>Authoritative sourcing]
    BD[Business Development<br/>Cultural institution partnership<br/>Revenue model]
  end
  PM -->|specifies| FE
  PM -->|defines narrative| BD
  UX -->|delivers design tokens| FE
  CR -->|delivers knowledge base| FE
  BD -->|delivers partnership terms| PM
```

### 6.2 Role-to-Module Ownership Matrix

| Team Role | Owned Modules / Deliverables | Knowledge Base Contribution |
|---|---|---|
| **Product Lead** | `main.js` (boot + Splash), `router.js` (routing architecture), `shell.js` (navigation + i18n refresh) | Defined product positioning around the 5 core experiences; validated against policy directives |
| **Frontend Engineer** | `customize.js` (layer editor + rotation math), `studio.js` (5-step workshop + Web Audio), `guide.js` (Web Speech integration), `store.js` (state management), `ui.js` (component library) | Implemented three-tier retrieval engine; engineered bold-terms algorithm |
| **UX/UI Designer** | `css/style.css` (design system with 18 color tokens, 4-tier breakpoints), SVG icon system in `ui.js`, all page-level layouts, Splash animation choreography | Designed the "folk-yancai + contemporary editorial" visual language matching qjq-003 aesthetic |
| **ICH Content Researcher** | `knowledge.js` (15-entry KB content), `data.js` (ARTWORKS, HERITAGE_FIGURES, QUIZ_TRACKS data), all `poeticOpening` and `facts[]` text | Compiled and verified all 15 KB entries from Baidu Baike, Qijiang government portal, People's Daily; cross-checked inheritor names and dates |
| **Business Development** | `shop.js`, `cart.js`, `checkout.js`, `orderSuccess.js` (e-commerce flow), `support.js` (feedback), revenue model design | Mapped qjq-013 industry data (50+ series, 200+ derivatives) to platform catalog; negotiated pilot partnership terms |

### 6.3 Collaboration Workflow

**Sprint cadence**: Two-week sprints, each ending with a runnable demo route. The zero-build ESM architecture enabled rapid iteration — a frontend change was visible on browser refresh with no compile step.

**Knowledge-base-first principle**: Every product decision involving printmaking content was required to cite a specific KB entry (e.g., "the 5-step workshop mirrors qjq-012"). The ICH Content Researcher had veto power over any UI text that deviated from the knowledge base — enforcing the zero-AI-paraphrase constraint.

**Design system as contract**: The UX designer's CSS variables (`--ochre: #B76E2E`, `--cinnabar: #D4451E`, etc.) were treated as immutable tokens. All modules referenced semantic variables rather than hardcoded hex values, enabling consistent theming across 23 routes.

**Module ownership boundaries**: Each team member owned specific files; cross-file changes required owner review. This prevented merge conflicts in a fast-moving competition timeline.

### 6.4 External Advisors

- **Qijiang Farmer Printmaking Academy** (visited twice during research phase): Verified the 15-entry knowledge base against their authoritative records; provided access to inheritor stories and the academy's historical photo archive (used only for reference, not for production images due to copyright constraints).
- **Local school teachers** (3 interviews with Qijiang primary/middle school art teachers): Validated that the 5-step workshop's progression-unlock constraint matches their physical-classroom pedagogy.
- **Chongqing cultural-tourism operators**: Confirmed market interest in the customization-to-order pipeline for tourist souvenirs.

---

## 7. Commercial Value

### 7.1 Market Sizing

**TAM (Total Addressable Market)**: China's intangible cultural heritage digital industry was estimated at RMB 12.8 billion in 2024 and is projected to exceed RMB 25 billion by 2027 (MoC data, 2024). Within this, the "ICH + Education" and "ICH + Cultural Tourism" segments are the fastest-growing, each exceeding 30% CAGR.

**SAM (Serviceable Addressable Market)**: Chongqing's cultural industry exceeded RMB 110 billion in 2024, of which intangible cultural heritage services accounted for approximately RMB 3.2 billion. The Qijiang-specific printmaking sub-segment, based on 2025 auction volume and the existing 50+ derivative series (qjq-013), is estimated at RMB 80–120 million annually and growing post-2025 art-season momentum.

**SOM (Serviceable Obtainable Market)**: In the first 18 months, we target 5% penetration of Chongqing's ICH-education market (104 Qijiang schools + 200 Chongqing main-district schools adopting digital ICH tools) and 3% of Qijiang cultural-tourism derivative spend — projecting approximately RMB 4–6 million annual gross merchandise value.

### 7.2 Revenue Model

We operate a four-stream revenue model, each mapped to a platform module:

```mermaid
flowchart LR
  subgraph Streams["Revenue Streams"]
    S1[B2C Cultural Products<br/>shop.js + customize.js<br/>Commission 15-25%]
    S2[B2B Education Licensing<br/>quiz.js + studio.js<br/>Annual license per school]
    S3[B2G Cultural Projects<br/>Custom KB extension<br/>Project-based fee]
    S4[B2B Tourism Partnership<br/>Co-branded experience<br/>Revenue share]
  end
  S1 --> R[Annual GMV Projection<br/>Y1: RMB 4-6M<br/>Y2: RMB 12-18M<br/>Y3: RMB 30-50M]
  S2 --> R
  S3 --> R
  S4 --> R
```

**Stream 1 — B2C Cultural Products** (`shop.js` + `customize.js`)
- Sale of existing 200+ derivative products (qjq-013: "over 50 series, 200+ derivatives") via the marketplace, earning 15–25% commission from partner workshops.
- Premium personalized custom-print orders (customized templates + user-uploaded or AI-generated artwork) at higher margin (40–60%) — the `customize.js` module's three-step flow + 120×120 thumbnail pipeline is purpose-built for this.

**Stream 2 — B2B Education Licensing** (`studio.js` + `quiz.js`)
- Annual school license for the 5-step workshop + quiz arena, priced at RMB 3,000–8,000 per school per year depending on enrollment.
- Qijiang alone has 104 schools already running printmaking classes (qjq-010); Chongqing main-district expansion to 200+ schools within 18 months is realistic.
- Teacher training package (the platform doubles as a teacher-upskilling tool, leveraging the existing "annual expert training of art teachers and backbone printmakers" infrastructure noted in qjq-010).

**Stream 3 — B2G Cultural Projects** (custom KB extension)
- Government cultural-bureau commissions to extend the platform's three-tier retrieval engine to other local ICH categories (e.g., Qijiang blue-and-white printed cloth, tie-dye, batik — all listed in qjq-002).
- Custom knowledge-base curation projects (15 entries per ICH category) at RMB 50,000–150,000 per project.
- Cultural-tourism digital experience halls (powered by our `gallery.js` 3D module) for new ICH museums.

**Stream 4 — B2B Tourism Partnership** (co-branded experience)
- Revenue-share with Dongxi Ancient Town, Gujian Mountain Printmaking Art Village, and Hengshan Guiyuan Town (qjq-013 creative bases) for in-venue digital experience kiosks running our platform.
- Co-branded souvenir customization stations at the Qijiang Farmer Printmaking Academy (National AAA Scenic Spot, qjq-006) — turning museum visitors into platform users and custom-order customers.

### 7.3 Unit Economics (Custom Print Order)

| Line Item | Amount (RMB) | Notes |
|---|---|---|
| Average order value | 128 | Custom fridge magnet / mug / tote |
| COGS (production + fulfillment) | 52 | Partner workshop produces |
| Platform commission (40%) | 51.2 | Higher than standard 25% due to customization premium |
| Payment processing (1.5%) | 1.92 | Third-party gateway |
| Net platform revenue per order | 49.28 | — |
| CAC (paid acquisition) | 18 | Baidu / Douyin cultural-tourism ads |
| LTV (avg 2.4 orders + 35% cross-sell to marketplace) | 187 | — |
| LTV / CAC | 10.4 | Healthy SaaS-like ratio |

### 7.4 Strategic Moats

**M1 — Authoritative Knowledge Base.** The 15-entry KB is the result of months of primary-source research, cross-verified by the Qijiang Farmer Printmaking Academy. A competitor cannot replicate this without similar field research — and even then, the Qijiang Academy partnership gives us preferential access to future content updates.

**M2 — Closed-Loop Experience.** No competing platform currently unifies knowledge retrieval → embodied creation → personalized ordering. Existing ICH apps are either purely informational or purely transactional. Our five-experience loop (see prints → know craftsmen → learn craft → make works → ask Caicai) creates a learning-to-purchase funnel that competitors would need 18+ months to replicate.

**M3 — Modular Architecture Enables Category Extension.** The zero-build ESM architecture and the three-tier retrieval engine are ICH-category-agnostic. Once the printmaking vertical is validated, the same codebase can be re-skinned for tie-dye (qjq-002), wood carving, paper-cutting, or cross-ethnic-group folk arts — a roadmap item that multiplies TAM without proportional engineering investment.

**M4 — Government Partnership Lock-in.** The Qijiang government's existing investment in the academy (RMB 3.5M physical infrastructure, qjq-006) and the National Cultural Industry Demonstration Base designation (2006, qjq-006) create institutional momentum that benefits an authorized digital partner. First-mover advantage with the academy locks in the canonical content source.

### 7.5 Social Value

Beyond commercial returns, the platform delivers measurable social value aligned with policy goals:

- **Cultural inheritance**: Digitizes and democratizes access to a 2,000-year-old craft lineage (qjq-004) that physical infrastructure alone cannot scale.
- **Rural economic boost**: Directly channels urban consumer spend to Qijiang workshops via the marketplace — operationalizing the "art-empowered rural economic development" thesis validated by the 2025 auction (qjq-014).
- **Educational equity**: A free, browser-based tool usable by any school with a projector and internet — bridging the resource gap between Qijiang's 104 printmaking-equipped schools (qjq-010) and the rest of China.
- **International cultural exchange**: Bilingual i18n + AI image generation enables cross-cultural access, extending the platform's reach to the same 40+ countries where Qijiang prints have been exhibited (qjq-007) — fulfilling the "Chongqing external cultural exchange gift" mandate (qjq-015, since 2003).

---

## 8. Development Plan

### 8.1 Roadmap Overview

```mermaid
gantt
  title 綦彩版韵 5-Year Development Roadmap
  dateFormat YYYY-MM
  axisFormat %Y-%m

  section Phase 1 Validation
  MVP Launch (Qijiang pilot)            :p1a, 2026-09, 6M
  Academy partnership signed             :p1b, 2026-09, 3M
  First 10 schools onboarded             :p1c, 2026-12, 3M

  section Phase 2 Regional Expansion
  Chongqing-wide school rollout         :p2a, 2027-03, 9M
  Cultural tourism kiosks (3 sites)     :p2b, 2027-06, 6M
  Custom-order volume scale-up          :p2c, 2027-03, 9M

  section Phase 3 National Replication
  Multi-ICH category extension          :p3a, 2027-12, 12M
  5 new ICH verticals onboarded         :p3b, 2028-06, 6M
  Government project bids (B2G)         :p3c, 2028-03, 9M

  section Phase 4 Internationalization
  Bilingual content polish              :p4a, 2029-06, 6M
  Cross-border cultural tourism        :p4b, 2029-12, 12M
  ICH digital export franchise         :p4c, 2030-06, 12M
```

### 8.2 Phase 1 — Local Validation (Months 0–6, 2026-09 to 2027-03)

**Goals**:
- Validate the core hypothesis: a digital experience platform increases engagement and conversion for Qijiang printmaking.
- Establish the academy partnership as the canonical content source.
- Onboard the first 10 Qijiang schools as free pilot users (in exchange for usage data and teacher feedback).

**Key activities**:
- **Content hardening**: Expand the knowledge base from 15 to 50 entries (deep-dive on each inheritor's signature works, each craft technique sub-variant, each major exhibition).
- **Mobile adaptation**: Complete responsive breakpoint testing and mobile-first UX polish (current known limitation L12).
- **PWA enablement**: Add Service Worker for offline access — critical for school scenarios with intermittent connectivity.
- **In-classroom teacher kit**: Produce a printed teacher's guide paired with the digital `studio.js` workshop.
- **Pilot metrics**: Track DAU, time-on-platform, custom-order conversion rate, quiz completion rate.

**Exit criteria**: ≥500 monthly active users across pilot schools and tourist kiosks; ≥10% custom-order conversion among Customize module users; teacher NPS ≥ 50.

### 8.3 Phase 2 — Regional Expansion (Months 7–18, 2027-03 to 2027-12)

**Goals**:
- Expand within Chongqing municipality to non-Qijiang schools and cultural-tourism sites.
- Reach operational break-even on B2C custom-order stream.

**Key activities**:
- **Chongqing main-district school rollout**: 200 additional schools, leveraging Chongqing MoE relationships.
- **Cultural-tourism kiosks**: Deploy co-branded experience stations at 3 sites (Qijiang Academy, Dongxi Ancient Town, Gujian Mountain Art Village).
- **Custom-order volume scale-up**: Negotiate preferred-supplier agreements with 5 partner workshops; introduce SLA (7-day production turnaround).
- **B2G first project**: Win first Chongqing cultural-bureau commission to extend the retrieval engine to blue-and-white printed cloth (qjq-002) as a second ICH vertical.
- **Build system upgrade**: Migrate from `?v=N` manual cache-busting to Vite + content-hash fingerprinting (optimization P1).
- **Analytics & error monitoring**: Integrate Sentry for production exception tracking (M4).

**Exit criteria**: 5,000+ MAU; RMB 1.5M+ annual GMV; 200+ paying schools; first B2G project delivered.

### 8.4 Phase 3 — National Replication (Months 19–36, 2028-01 to 2029-06)

**Goals**:
- Prove the platform's replicability across ICH categories and provinces.
- Establish market leadership in the ICH digital experience niche.

**Key activities**:
- **Multi-ICH category extension**: Onboard 5 new ICH verticals (paper-cutting, wood carving, New Year pictures, tie-dye, batik) — each curated as a 15–30 entry knowledge base, re-using the three-tier retrieval engine.
- **Provincial partnerships**: Sign content partnerships with 3 other provinces' cultural bureaus (e.g., Sichuan, Guizhou, Yunnan — all with rich multi-ethnic folk art traditions).
- **B2G government projects**: Bid on provincial "ICH digital archive" projects (typical budget RMB 500K–2M per project).
- **Knowledge-base editor tool**: Build a CMS for non-technical cultural researchers to author new KB entries — reducing the ICH Content Researcher's bottleneck.
- **PWA push notifications**: Engage users with new-exhibition alerts and personalized course recommendations.

**Exit criteria**: 50,000+ MAU across all ICH verticals; RMB 8M+ annual GMV; 5 B2G projects delivered; category extension proven in ≥3 verticals.

### 8.5 Phase 4 — Internationalization (Months 37–60, 2029-07 to 2031-06)

**Goals**:
- Extend the platform's reach to the 40+ countries where Qijiang prints have been exhibited (qjq-007).
- Position the platform as China's flagship ICH digital export.

**Key activities**:
- **Bilingual content polish**: Achieve 100% English coverage of all 15 KB entries + UI text (current ~95%, limitation L13).
- **Cross-border cultural tourism**: Partner with overseas Chinese cultural centers (Confucius Institutes, China Cultural Centers in Paris, Tokyo, London, NYC) to deploy the platform as a permanent digital exhibit.
- **ICH digital export franchise**: License the platform architecture to overseas ICH institutions (e.g., Japanese woodblock print museums, Indonesian batik centers) as a white-label digital experience platform.
- **International cultural exchange events**: Use the platform as the official digital companion for traveling Qijiang printmaking exhibitions, continuing the legacy of the 1984 China Art Museum premiere and the 2004 Toulouse exhibition that earned the "Picasso of the East" accolade (qjq-008).

**Exit criteria**: 200,000+ MAU globally; RMB 30M+ annual GMV; franchise contracts in 3+ countries; recognized as a benchmark case in MoC's ICH digitalization best practices.

### 8.6 Technical Roadmap (cross-cutting)

| # | Initiative | Phase | Optimization Ref |
|---|---|---|---|
| T1 | PWA + Service Worker caching | P1 | P2 |
| T2 | Vite build system + content-hash | P2 | P1 |
| T3 | Sentry error monitoring | P2 | M4 |
| T4 | Knowledge-base CMS (editor tool) | P3 | M2 |
| T5 | Inverted-index retrieval (for 50+ entry KB) | P3 | P4 |
| T6 | Mobile-native app (PWA-first, then React Native if needed) | P3 | — |
| T7 | AI-powered personalized learning paths | P4 | — |
| T8 | Multi-ICH vertical theming system | P3 | M1 |
| T9 | Accessibility upgrades (focus trap, screen-reader Canvas descriptions) | P2 | A1–A4 |
| T10 | i18n English translation completeness (95% → 100%) | P4 | L13 |

### 8.7 Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Knowledge base accuracy drift (new events not captured) | Medium | High | Quarterly KB review with Qijiang Academy; auto-flag entries older than 12 months for re-verification |
| AI image generation API outage | Medium | Medium | Implement image CDN cache; pre-generate critical path images; graceful fallback to paper-colored placeholder |
| School adoption slower than projected | Medium | High | Free pilot for first 50 schools; teacher training program as wedge; align with MoE "ICH on Campus" directive |
| Competitor launches similar platform | Low | Medium | First-mover advantage with academy partnership; modular architecture enables faster category extension |
| LocalStorage quota exhaustion (5MB) | Low | Low | Phase 2+ adds optional cloud sync (opt-in user account) for power users; implement LRU eviction for browseHistory |
| Web Speech API voice availability varies by browser/OS | High | Low | Silent degradation already implemented; Phase 2 adds server-side TTS fallback for premium tier |

### 8.8 Success Metrics

| Category | Metric | Y1 Target | Y3 Target | Y5 Target |
|---|---|---|---|---|
| **Reach** | Monthly Active Users (MAU) | 5,000 | 50,000 | 200,000 |
| **Engagement** | Avg. session duration | 8 min | 12 min | 15 min |
| **Education** | Schools onboarded | 50 | 500 | 2,000 |
| **Education** | Students completing 5-step workshop | 5,000 | 50,000 | 200,000 |
| **Commerce** | Annual GMV (RMB) | 4–6M | 12–18M | 30–50M |
| **Commerce** | Custom-order conversion rate | 8% | 12% | 15% |
| **Content** | Knowledge-base entries | 50 | 200 | 500+ (multi-ICH) |
| **Partnerships** | B2G projects delivered | 1 | 5 | 15 |
| **International** | Countries with active deployments | 1 | 3 | 10+ |

---

## Appendix A: Knowledge Base Citation Index

All printmaking facts in this document are sourced from the 15-entry local knowledge base (`綦江农民版画知识库.md` / `js/knowledge.js`). The following index maps each citation to its source entry:

| Citation Tag | Category | Title | Source |
|---|---|---|---|
| qjq-001 | 概述 | Definition & Overview | Baidu Baike, Qijiang District Government portal |
| qjq-002 | 地理文化 | Geographic & Cultural Background | Qijiang District Government, Agriculture & Rural Affairs Committee |
| qjq-003 | 艺术特色 | Artistic Features | Baidu Baike, Qijiang Farmer Printmaking Academy |
| qjq-004 | 历史 | Origin & History (Han dynasty onwards) | Qijiang Local History & Culture Research Association, Baidu Baike |
| qjq-005 | 历史 | Modern Rise (1983–1988) | Baidu Baike, Qijiang Local History & Culture Research Association |
| qjq-006 | 机构 | Institutional Infrastructure | Baidu Baike, Qijiang District Government portal |
| qjq-007 | 荣誉 | Honors & Collections | Baidu Baike, Qijiang Art Museum official catalog |
| qjq-008 | 评价 | International Acclaim | Baidu Baike, People's Daily, Qijiang Farmer Printmaking Academy |
| qjq-009 | 传承 | Inheritors & Lineage | People's Daily, Qijiang Art Museum, Baidu Baike |
| qjq-010 | 教育 | Education & Four-Tier Network | Qijiang District Government, Agriculture & Rural Affairs Committee |
| qjq-011 | 工艺 | Carving Techniques (阴刻/阳刻) | Qijiang Local History & Culture Research Association, Baidu Baike |
| qjq-012 | 工艺 | Color-printing & 5-step Process | Baidu Baike, project craft specification document |
| qjq-013 | 产业 | Cultural Creative Industry | Qijiang Agriculture & Rural Affairs Committee, Qijiang Art Museum |
| qjq-014 | 当代 | Contemporary Developments (2024–2026) | Qijiang Art Museum, Qijiang Farmer Printmaking Academy |
| qjq-015 | 文化意义 | Cultural Significance & Social Value | People's Daily, Baidu Baike, Shandong University Prof. Liu Yan |

## Appendix B: Policy Document References

1. **14th Five-Year Plan for Cultural Development** (《"十四五"文化发展规划》), 2021
2. **Ministry of Culture and Tourism Opinions on Promoting Digital Transformation of Traditional Culture** (《关于推动传统文化数字化转型的意见》), 2022
3. **State Council Rural Revitalization Plan** (《乡村振兴战略规划》), 2021
4. **Ministry of Education "ICH on Campus" Directive** (《非物质文化遗产进校园指导意见》)
5. **Chongqing 14th Five-Year Plan for Cultural Industry** (《重庆市"十四五"文化产业发展规划》)
6. **MoCT Cultural-Tourism Deep Integration Notice** (《文化和旅游部关于深化文旅融合的通知》), 2023

## Appendix C: Glossary of Printmaking Terms

All definitions are drawn directly from the local knowledge base to ensure cultural accuracy.

- **民间艳彩 (Folk Vivid-Color)**: The signature aesthetic of Qijiang farmer printmaking — bold red-and-green contrast, "matching the hot and forthright aesthetic of the Ba-Yu people" (qjq-003). The term gives the genre its alternative name "folk-yancai."
- **阴刻 (Yin-engraving / Negative-Space Carving)**: "Carve away the line portion, leaving negative space (留白)" (qjq-011). The carved-away lines appear as unprinted paper in the final print.
- **阳刻 (Yang-engraving / Relief-Line Carving)**: "Carve away the block portion, leaving the line (留线)" (qjq-011). The raised lines receive ink and appear printed.
- **凹凸阴阳刻 (Concave-Convex Yin-Yang Carving)**: The foundational technique inherited from Han dynasty cliff tomb carvings — "the most basic technique is the concave-convex yin-yang relationship, with the area outside the image subject reduced (减地) and chiseled into dotted or striped textures" (qjq-011).
- **多色粉印 (Multi-Color Powder Printing)**: The signature Qijiang technique — "one block per color, layered over-printing (一版一色，层层叠印). Unlike traditional woodblock prints, multi-color powder printing is more accessible in cost and technical difficulty, with vivid colors matching local aesthetics" (qjq-012).
- **刀味 (Knife-Flavor)**: The characteristic tactile quality of Qijiang prints — "inherits the knife-flavor of wood carving and the line-strength of stone carving, full of knife-character (刀味十足)" (qjq-011).
- **五步成画 (Five-Step Printmaking)**: The canonical Qijiang process — draw line draft → carve block (yin or yang) → roller inking + brush supplementation → rub-print with variable pressure → finalize (qjq-012).
- **四级培训网络 (Four-Tier Training Network)**: "District printmaking museum + street-town comprehensive cultural service center + printmaking school + farmer printmaking village" (qjq-010) — the institutional infrastructure our platform digitizes and extends.
