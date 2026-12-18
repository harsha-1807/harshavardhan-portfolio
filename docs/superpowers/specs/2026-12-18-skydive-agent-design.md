# Skydive scroll + guide agent — design

## Intent
Make the portfolio memorable: scrolling the page feels like a free-fall skydive, and a small
guide agent flies around the page, answers questions about Harshavardhan, suggests where to go,
and can talk and listen. Visitors (recruiters, engineers) should find work faster, not slower.

## Goals
- Skydive scroll: sky gradient that darkens as you fall, parallax clouds drifting past, an
  altimeter counting 12,000 ft → 0 ft that "lands" at the contact section.
- Agent orb: glowing orb with eyes, orbits/drifts around the viewport edge, leans toward the
  cursor when idle, flies to the side of the section you're in. Click opens a chat panel.
- Suggestions: chips in the chat that change with the current section; clicking one answers
  and scrolls there.
- Voice modes: off / speak replies (TTS) / conversation (TTS + mic auto-listen after reply).
  Push-to-talk mic button. Web Speech API only.
- Click effects: particle burst + tiny parachute where the user clicks.

## Non-goals
- No real LLM yet. Answers are scripted from `src/data/profile.ts` (keyword intents).
  The brain is one function `answer(query) => { text, scrollTo? }` so Claude can be plugged in later.
- No new dependencies (no framer-motion / three.js). CSS + requestAnimationFrame.

## Anti-goals
- Content becomes hard to read or reach. Effects sit behind content (`pointer-events: none`)
  except the orb and panel.
- Motion for users with `prefers-reduced-motion: reduce`: clouds static, no particles,
  orb stays docked bottom-right.
- Page breaks without JS: all sections stay server-rendered; effects are client islands.

## Constraints
- Next.js 16 app router, React 19, Tailwind 4. Client components via `"use client"`.
- SpeechRecognition missing in Firefox: hide mic, keep TTS.

## Approaches
1. **CSS/rAF client islands, scripted brain (picked).** Zero deps, free, no hallucination.
2. Framer Motion + Claude API route. Richer motion and real chat, but adds deps, a key on
   Vercel and per-chat cost. Deferred.
3. Three.js 3D sky. Heavy bundle, overkill for a résumé site. Dropped.

## Parts
- `src/components/skydive/SkyBackground.tsx` — fixed sky gradient + cloud layers, driven by scroll progress.
- `src/components/skydive/Altimeter.tsx` — fixed side gauge.
- `src/components/skydive/ClickEffects.tsx` — canvas particle bursts on click.
- `src/components/agent/Agent.tsx` — orb motion, chat panel, suggestions, voice.
- `src/components/agent/brain.ts` — intent matching over profile data.
- `src/components/agent/voice.ts` — TTS / STT wrappers.
- `src/hooks/useScrollProgress.ts`, `useActiveSection.ts`.

## Left to the builder
Exact colors, cloud shapes, orb easing constants, copy of agent replies.
