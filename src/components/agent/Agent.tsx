"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { answer, suggestionsFor, type Reply, type SectionId } from "./brain";
import { canListen, listen, speak, stopSpeaking, type VoiceMode } from "./voice";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Message = { from: "agent" | "user"; text: string; href?: string };

const ORB = 56;
const MARGIN = 20;
const IDLE_MS = 3000;
const ORBIT_SPEED = 0.00012; // radians per ms
const MOBILE_MAX = 640;

const MODES: VoiceMode[] = ["off", "speak", "conversation"];
const MODE_LABEL: Record<VoiceMode, string> = { off: "voice off", speak: "speak", conversation: "talk" };

const GREETING: Message = {
  from: "agent",
  text: "Hey! I'm the guide on this jump. Ask me anything about Harshavardhan, or tap a suggestion.",
};

const noopSubscribe = () => () => {};

export function Agent() {
  const section = useActiveSection();
  const reduced = useReducedMotion();
  const micSupported = useSyncExternalStore(noopSubscribe, canListen, () => false);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<VoiceMode>("off");
  const [listening, setListening] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [prevSection, setPrevSection] = useState<SectionId>(section);

  const orbRef = useRef<HTMLDivElement>(null);
  const pupilsRef = useRef<HTMLSpanElement[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef(open);
  const modeRef = useRef(mode);
  const stopListenRef = useRef<(() => void) | null>(null);
  const sendRef = useRef<(q: string) => void>(() => {});

  // Proactive suggestion when the visitor falls into a new section.
  if (section !== prevSection) {
    setPrevSection(section);
    if (!open) setTip(suggestionsFor(section)[0]);
  }

  useEffect(() => {
    if (!tip) return;
    const t = setTimeout(() => setTip(null), 4500);
    return () => clearTimeout(t);
  }, [tip]);

  useEffect(() => {
    openRef.current = open;
    modeRef.current = mode;
  }, [open, mode]);

  // Orb flight: orbit the viewport edge, drift near an idle cursor, dock when open.
  useEffect(() => {
    const orb = orbRef.current;
    if (!orb) return;

    const dock = () => ({ x: window.innerWidth - ORB - MARGIN, y: window.innerHeight - ORB - MARGIN });
    const pos = dock();
    const cursor = { x: 0, y: 0, known: false, lastMove: 0 };
    let hovering = false;
    let angle = Math.PI / 4; // start near bottom-right
    let last = 0;
    let frame = 0;

    const place = () => {
      orb.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    const lookAt = (x: number, y: number) => {
      const dx = x - (pos.x + ORB / 2);
      const dy = y - (pos.y + ORB / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(3, d / 40);
      for (const p of pupilsRef.current) {
        if (p) p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - (last || now));
      last = now;
      const W = window.innerWidth;
      const H = window.innerHeight;

      let target = dock();
      if (!openRef.current && W > MOBILE_MAX) {
        if (!hovering) angle += ORBIT_SPEED * dt;
        const rx = W / 2 - ORB / 2 - MARGIN;
        const ry = H / 2 - ORB / 2 - MARGIN - 30;
        target = {
          x: W / 2 + Math.cos(angle) * rx - ORB / 2,
          y: H / 2 + 30 + Math.sin(angle) * ry - ORB / 2,
        };
        if (hovering) {
          // Stay put under a resting cursor so the orb is easy to click.
          target = { x: pos.x, y: pos.y };
        } else if (cursor.known && now - cursor.lastMove > IDLE_MS) {
          // Hover beside the idle cursor, not on top of it.
          const near = {
            x: Math.min(W - ORB - MARGIN, Math.max(MARGIN, cursor.x + 40)),
            y: Math.min(H - ORB - MARGIN, Math.max(MARGIN, cursor.y - ORB - 20)),
          };
          target = { x: target.x * 0.25 + near.x * 0.75, y: target.y * 0.25 + near.y * 0.75 };
        }
      }

      const ease = Math.min(1, dt * 0.003);
      pos.x += (target.x - pos.x) * ease;
      pos.y += (target.y - pos.y) * ease;
      // Never let the orb sit off-screen (e.g. right after the viewport shrinks).
      pos.x = Math.min(Math.max(pos.x, MARGIN), W - ORB - MARGIN);
      pos.y = Math.min(Math.max(pos.y, MARGIN), H - ORB - MARGIN);
      place();
      if (cursor.known) lookAt(cursor.x, cursor.y);
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.lastMove = performance.now();
      cursor.known = e.pointerType === "mouse";
      if (reduced) lookAt(cursor.x, cursor.y);
    };
    const onEnter = () => (hovering = true);
    const onLeave = () => (hovering = false);
    const onResize = () => {
      if (reduced) {
        Object.assign(pos, dock());
        place();
      }
    };

    place();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    orb.addEventListener("pointerenter", onEnter);
    orb.addEventListener("pointerleave", onLeave);
    if (!reduced) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      orb.removeEventListener("pointerenter", onEnter);
      orb.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  const stopListening = useCallback(() => {
    stopListenRef.current?.();
    stopListenRef.current = null;
    setListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (stopListenRef.current) return;
    stopSpeaking();
    setListening(true);
    stopListenRef.current = listen(
      (text) => sendRef.current(text),
      () => {
        stopListenRef.current = null;
        setListening(false);
      },
    );
  }, []);

  const respond = useCallback(
    (reply: Reply) => {
      setMessages((m) => [...m, { from: "agent", text: reply.text, href: reply.href }]);
      if (reply.scrollTo) {
        const el = reply.scrollTo === "top" ? document.getElementById("top") : document.getElementById(reply.scrollTo);
        el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
      const m = modeRef.current;
      if (m === "off") return;
      speak(reply.text, () => {
        // Conversation mode: hand the mic back once the guide stops talking.
        if (modeRef.current === "conversation" && openRef.current && canListen()) startListening();
      });
    },
    [reduced, startListening],
  );

  const send = useCallback(
    (q: string) => {
      const text = q.trim();
      if (!text) return;
      setOpen(true);
      setTip(null);
      setMessages((m) => [...m, { from: "user", text }]);
      setInput("");
      respond(answer(text));
    },
    [respond],
  );

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const close = useCallback(() => {
    setOpen(false);
    stopSpeaking();
    stopListening();
  }, [stopListening]);

  const cycleMode = () => {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    setMode(next);
    modeRef.current = next;
    if (next === "off") {
      stopSpeaking();
      stopListening();
    }
  };

  // Esc closes; keep newest message in view.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    // Phones: don't pop the on-screen keyboard just because the panel opened.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      {open && (
        <section
          aria-label="Guide chat"
          className="agent-panel fixed bottom-[92px] right-4 z-40 flex max-h-[70dvh] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-xl border border-border bg-surface/95 shadow-2xl backdrop-blur"
        >
          <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 font-mono text-xs">
            <span className="text-foreground">
              guide <span className="text-muted">· {section === "top" ? "12,000 ft" : section}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleMode}
                aria-label={`Voice mode: ${MODE_LABEL[mode]}. Click to change.`}
                className={`rounded border px-2 py-1 transition-colors ${
                  mode === "off" ? "border-border text-muted hover:text-foreground" : "border-accent text-accent"
                }`}
              >
                {MODE_LABEL[mode]}
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close guide"
                className="rounded px-2 py-1 text-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>
          </header>

          <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex"}>
                <p
                  className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                    m.from === "user" ? "bg-accent text-background" : "border border-border bg-background/60"
                  }`}
                >
                  {m.text}
                  {m.href && (
                    <a
                      href={m.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block font-mono text-xs text-accent underline"
                    >
                      open resume ↗
                    </a>
                  )}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {suggestionsFor(section).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
              >
                {s}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border p-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? "Listening…" : "Ask about projects, skills…"}
              aria-label="Ask the guide"
              className="min-w-0 flex-1 rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            {micSupported && (
              <button
                type="button"
                onClick={listening ? stopListening : startListening}
                aria-label={listening ? "Stop listening" : "Speak your question"}
                aria-pressed={listening}
                className={`grid h-9 w-9 place-items-center rounded border transition-colors ${
                  listening ? "agent-listening border-accent text-accent" : "border-border text-muted hover:text-foreground"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <rect x="9" y="3" width="6" height="11" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                </svg>
              </button>
            )}
            <button
              type="submit"
              className="rounded border border-accent px-3 py-2 font-mono text-xs text-accent transition-colors hover:bg-accent hover:text-background"
            >
              send
            </button>
          </form>
        </section>
      )}

      <div
        ref={orbRef}
        className="fixed left-0 top-0 z-40"
        style={{ transform: `translate3d(calc(100vw - ${ORB + MARGIN}px), calc(100vh - ${ORB + MARGIN}px), 0)` }}
      >
        {tip && !open && (
          <button
            type="button"
            onClick={() => send(tip)}
            className="agent-tip absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-lg border border-accent/60 bg-surface px-3 py-1.5 font-mono text-xs text-accent shadow-lg"
          >
            {tip}?
          </button>
        )}
        <button
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-label={open ? "Close guide" : "Open guide"}
          aria-expanded={open}
          className="agent-orb relative grid place-items-center rounded-full"
          style={{ width: ORB, height: ORB }}
        >
          <span className="flex gap-2">
            {[0, 1].map((i) => (
              <span key={i} className="agent-eye grid h-3.5 w-2.5 place-items-center rounded-full bg-white">
                <span
                  ref={(el) => {
                    if (el) pupilsRef.current[i] = el;
                  }}
                  className="block h-1.5 w-1.5 rounded-full bg-[#0b0d10] transition-transform duration-100"
                />
              </span>
            ))}
          </span>
        </button>
      </div>
    </>
  );
}
