import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Minimal fake of the browser speech API: cancel() fires the current
// utterance's onerror, like Chrome does ("interrupted" / "canceled").
type Utt = { text: string; onend: (() => void) | null; onerror: (() => void) | null; lang?: string; rate?: number };
let current: Utt | null = null;
let spoken: string[] = [];

class FakeUtterance implements Utt {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

beforeEach(() => {
  current = null;
  spoken = [];
  Object.assign(globalThis, {
    SpeechSynthesisUtterance: FakeUtterance,
    window: {
      speechSynthesis: {
        speak(u: Utt) {
          current = u;
          spoken.push(u.text);
        },
        cancel() {
          const u = current;
          current = null;
          u?.onerror?.();
        },
      },
    },
  });
});

test("a new reply does not fire the interrupted reply's onEnd", async () => {
  const { speak } = await import("./voice");
  let firstEnded = false;
  speak("first", () => (firstEnded = true));
  speak("second");
  assert.equal(firstEnded, false);
  assert.deepEqual(spoken, ["first", "second"]);
});

test("stopSpeaking does not fire onEnd", async () => {
  const { speak, stopSpeaking } = await import("./voice");
  let ended = false;
  speak("hello", () => (ended = true));
  stopSpeaking();
  assert.equal(ended, false);
});

test("onEnd fires when speech finishes normally", async () => {
  const { speak } = await import("./voice");
  let ended = false;
  speak("hello", () => (ended = true));
  current?.onend?.();
  assert.equal(ended, true);
});
