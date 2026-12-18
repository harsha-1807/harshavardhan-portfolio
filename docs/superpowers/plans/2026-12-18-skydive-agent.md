# Skydive scroll + guide agent Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Free-fall skydive scroll effects plus a flying guide agent with suggestions, voice and click effects.

**Architecture:** Page sections stay server-rendered. A few `"use client"` islands mounted in `page.tsx` read scroll progress and the active section, and draw fixed layers behind/over content. The agent's brain is a pure function over `profile` so it can be unit-tested and later swapped for Claude.

**Tech Stack:** Next.js 16 app router, React 19, Tailwind 4, Web Speech API, canvas. Tests: `node:test` via `npx tsx --test`.

**Spec:** `docs/superpowers/specs/2026-12-18-skydive-agent-design.md`

## Global Constraints
- No new runtime dependencies.
- Altimeter range 12,000 ft → 0 ft over scroll progress 0 → 1.
- Voice modes exactly: `"off" | "speak" | "conversation"`.
- `prefers-reduced-motion: reduce`: static clouds, no particles, orb docked bottom-right.
- Decorative layers use `pointer-events: none` and `aria-hidden`.
- Hide mic when `SpeechRecognition`/`webkitSpeechRecognition` is missing.

## Review Focus
- Unknown/empty question → brain returns a fallback that offers suggestions, never throws.
- Clicks on links/buttons still work with click effects on (effects listener is passive, never `preventDefault`).
- TTS mid-speech when mode switches to `off` → speech cancels immediately.
- Short viewport / page shorter than window → progress clamps to [0, 1], no NaN.
- Chat panel on mobile (≤ 640px) fits the screen and doesn't cover the whole page.

---

### Task 1: Agent brain

**Files:**
- Create: `src/components/agent/brain.ts`
- Test: `src/components/agent/brain.test.ts`

**Interfaces:**
- Produces: `type SectionId = "top" | "about" | "experience" | "projects" | "skills" | "contact"`;
  `type Reply = { text: string; scrollTo?: SectionId; href?: string }`;
  `answer(query: string): Reply`; `suggestionsFor(section: SectionId): string[]` (3–4 chips, each answerable by `answer`).

- [ ] **Step 1: Write failing tests**
```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, suggestionsFor } from "./brain";
test("projects", () => { const r = answer("show me your projects"); assert.equal(r.scrollTo, "projects"); assert.match(r.text, /BRD Agent/); });
test("skills", () => assert.equal(answer("what's your stack?").scrollTo, "skills"));
test("experience", () => assert.match(answer("where have you worked").text, /Morgan Stanley/));
test("contact", () => assert.equal(answer("how do I reach you").scrollTo, "contact"));
test("resume", () => assert.equal(answer("download resume").href, "/Harshavardhan_SR_SDE_Resume.pdf"));
test("fallback", () => { for (const q of ["", "   ", "asdfgh"]) assert.ok(answer(q).text.length > 0); });
test("chips answerable", () => { for (const s of ["top","about","experience","projects","skills","contact"] as const) for (const c of suggestionsFor(s)) assert.notEqual(answer(c).text, answer("asdfgh").text); });
```
- [ ] **Step 2:** `npx -y tsx --test src/components/agent/brain.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Implement: lowercase query, match keyword lists per intent (projects, experience, skills, about, contact, resume, greeting), build text from `profile`.
- [ ] **Step 4:** Re-run → all PASS.

### Task 2: Scroll hooks + sky + altimeter

**Files:**
- Create: `src/hooks/useScrollProgress.ts`, `src/hooks/useActiveSection.ts`, `src/hooks/useReducedMotion.ts`
- Create: `src/components/skydive/SkyBackground.tsx`, `src/components/skydive/Altimeter.tsx`
- Modify: `src/app/page.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces: `useScrollProgress(): number` (0–1, clamped, rAF-throttled); `useActiveSection(): SectionId` (IntersectionObserver on section ids); `useReducedMotion(): boolean`.

- [ ] **Step 1:** Sky: fixed `-z-10` layer, gradient interpolates from light sky (`#7ab8e8`) at progress 0 through dusk to the existing `--background` at 1; 3 cloud layers with different parallax speeds; dark overlay keeps text contrast ≥ 4.5:1.
- [ ] **Step 2:** Hero text readable on the sky (adjust hero colors in `page.tsx` only if contrast fails).
- [ ] **Step 3:** Altimeter: fixed right edge, hidden below `sm`, shows `Math.round(12000 * (1 - p) / 100) * 100` ft with a moving marker; shows "LANDED" at p ≥ 0.99.
- [ ] **Step 4:** `npm run lint && npm run build` → no errors.

### Task 3: Click effects

**Files:** Create `src/components/skydive/ClickEffects.tsx`; Modify `src/app/page.tsx`.

- [ ] **Step 1:** Full-screen fixed canvas (`pointer-events:none`, `z-50`), `pointerdown` listener `{ passive: true }` on window; spawn ~14 accent-colored particles + one small parachute glyph that drifts down and fades over ~1.2s; stop rAF when nothing is alive; no-op when reduced motion. Handle DPR and resize.
- [ ] **Step 2:** Lint + build pass; in browser, nav links and buttons still navigate.

### Task 4: Voice

**Files:** Create `src/components/agent/voice.ts`.

**Interfaces:**
- Produces: `type VoiceMode = "off" | "speak" | "conversation"`; `canListen(): boolean`; `speak(text: string, onEnd?: () => void): void`; `stopSpeaking(): void`; `listen(onResult: (text: string) => void, onEnd: () => void): () => void` (returns stop function).

- [ ] **Step 1:** Implement with `speechSynthesis` / `SpeechRecognition ?? webkitSpeechRecognition`, lang `en-US`, single result. SSR-safe (guard `typeof window`).
- [ ] **Step 2:** Lint passes.

### Task 5: Agent orb + chat panel

**Files:** Create `src/components/agent/Agent.tsx`; Modify `src/app/page.tsx`, `src/app/globals.css`.

**Interfaces:**
- Consumes: `answer`, `suggestionsFor` (Task 1); `useActiveSection`, `useReducedMotion` (Task 2); voice API (Task 4).

- [ ] **Step 1:** Orb: 56px glowing accent circle with two eyes that track the cursor. Position = orbit target (ellipse around viewport edge, angle advances slowly; side biased by active section) blended toward cursor when idle > 3s; eased via rAF lerp. Reduced motion → fixed bottom-right. Button with `aria-label="Open guide"`.
- [ ] **Step 2:** Click orb → orb docks bottom-right, panel opens (max-w 360px, max-h 70vh, full-width minus margins on mobile). Greeting message, message list, input, send, suggestion chips from `suggestionsFor(activeSection)`.
- [ ] **Step 3:** On reply: push message; if `scrollTo`, `document.getElementById(id).scrollIntoView({behavior:"smooth"})`; if `href`, show a link. Speak reply when mode ≠ off; in `conversation` mode start `listen` after speech ends.
- [ ] **Step 4:** Header controls: voice mode toggle cycling off → speak → conversation (stops speech on off), mic push-to-talk button only when `canListen()`. Esc closes panel.
- [ ] **Step 5:** Lint + build pass.

### Task 6: Verify in browser and commit

- [ ] **Step 1:** `npm run dev`; in browser check: sky changes on scroll, altimeter hits LANDED at contact, click particles, orb orbits, chip "Show projects" scrolls and answers, voice toggle speaks, no console errors, mobile width 390px layout OK.
- [ ] **Step 2:** `npx -y tsx --test src/components/agent/brain.test.ts` PASS.
- [ ] **Step 3:** Single commit of spec, plan and feature; push to `origin main` with the personal account.
