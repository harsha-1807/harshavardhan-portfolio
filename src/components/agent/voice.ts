// Thin wrappers over the browser Web Speech API. Every function is safe to
// call during server rendering or in browsers without speech support.

export type VoiceMode = "off" | "speak" | "conversation";

type RecognitionResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
};

type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function canListen(): boolean {
  return recognitionCtor() !== undefined;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// The utterance currently speaking. Its handlers are detached before any
// cancel(), because Chrome fires onerror on a cancelled utterance and that
// would wrongly run its onEnd (e.g. reopening the mic in conversation mode).
let currentUtterance: SpeechSynthesisUtterance | null = null;

function cancelCurrent(): void {
  if (currentUtterance) {
    currentUtterance.onend = null;
    currentUtterance.onerror = null;
    currentUtterance = null;
  }
  window.speechSynthesis.cancel();
}

export function speak(text: string, onEnd?: () => void): void {
  if (!canSpeak()) {
    onEnd?.();
    return;
  }
  cancelCurrent();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 1.05;
  const done = () => {
    if (currentUtterance === u) currentUtterance = null;
    onEnd?.();
  };
  u.onend = done;
  u.onerror = done;
  currentUtterance = u;
  window.speechSynthesis.speak(u);
}

/** Stop talking. Does not run the interrupted reply's onEnd. */
export function stopSpeaking(): void {
  if (canSpeak()) cancelCurrent();
}

/** Listen for one phrase. Returns a function that stops listening. */
export function listen(onResult: (text: string) => void, onEnd: () => void): () => void {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    onEnd();
    return () => {};
  }
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const text = e.results[0]?.[0]?.transcript?.trim();
    if (text) onResult(text);
  };
  rec.onend = () => onEnd();
  rec.onerror = () => {}; // onend still fires after an error
  try {
    rec.start();
  } catch {
    onEnd();
  }
  return () => rec.stop();
}
