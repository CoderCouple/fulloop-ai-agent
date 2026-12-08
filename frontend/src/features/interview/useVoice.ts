import { useCallback, useEffect, useRef, useState } from "react";

const PREF_KEY = "voice-prefs";

interface VoicePrefs {
  readAloud: boolean;
}

function loadVoicePrefs(): VoicePrefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (raw) return { readAloud: !!JSON.parse(raw).readAloud };
  } catch {
    /* ignore */
  }
  return { readAloud: false };
}

function saveVoicePrefs(p: VoicePrefs) {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** Markdown → speakable text: drops code blocks and inline code, links, emphasis and list markers. */
export function speakableText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " (code omitted) ")
    .replace(/`[^`]*`/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/[*_~>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

type RecognitionCtor = new () => SpeechRecognitionLike;
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export interface UseVoiceOptions {
  /** Called with the full dictated text so far (final + interim) while listening. */
  onTranscript?: (text: string) => void;
}

/**
 * Browser-only voice: speech-to-text with the Web Speech API (no keys) and read-aloud with speechSynthesis.
 * The read-aloud setting is remembered in localStorage.
 */
export function useVoice({ onTranscript }: UseVoiceOptions = {}) {
  const Ctor = recognitionCtor();
  const canListen = !!Ctor;
  const canSpeak = typeof window !== "undefined" && !!window.speechSynthesis;
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readAloud, setReadAloudState] = useState(() => loadVoicePrefs().readAloud);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const baseRef = useRef("");
  const transcriptRef = useRef(onTranscript);
  transcriptRef.current = onTranscript;

  const stopSpeaking = useCallback(() => {
    if (canSpeak) window.speechSynthesis?.cancel();
  }, [canSpeak]);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const startListening = useCallback(
    (existingText = "") => {
      if (!Ctor) {
        setError("Voice input isn't supported in this browser. Try Chrome or Edge.");
        return;
      }
      stopSpeaking();
      setError(null);
      const rec = new Ctor();
      rec.continuous = false; // stops automatically after a pause
      rec.interimResults = true;
      rec.lang = navigator.language || "en-US";
      baseRef.current = existingText ? `${existingText.trimEnd()} ` : "";
      let finalText = "";
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        transcriptRef.current?.(`${baseRef.current}${finalText}${interim}`.trimStart());
      };
      rec.onerror = (e) => {
        if (e.error !== "no-speech" && e.error !== "aborted") setError(e.error === "not-allowed" ? "Microphone access was blocked." : `Voice input error: ${e.error}`);
      };
      rec.onend = () => {
        setListening(false);
        recRef.current = null;
      };
      recRef.current = rec;
      setListening(true);
      rec.start();
    },
    [Ctor, stopSpeaking],
  );

  const speak = useCallback(
    (markdown: string) => {
      if (!canSpeak || !readAloud) return;
      const text = speakableText(markdown);
      if (!text) return;
      window.speechSynthesis?.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    },
    [canSpeak, readAloud],
  );

  const setReadAloud = useCallback(
    (on: boolean) => {
      setReadAloudState(on);
      saveVoicePrefs({ readAloud: on });
      if (!on) stopSpeaking();
    },
    [stopSpeaking],
  );

  // Esc stops speech anywhere on the page.
  useEffect(() => {
    if (!canSpeak) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && window.speechSynthesis?.cancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSpeak]);

  useEffect(() => () => {
    recRef.current?.stop();
    if (canSpeak) window.speechSynthesis?.cancel();
  }, [canSpeak]);

  return { canListen, canSpeak, listening, error, startListening, stopListening, readAloud, setReadAloud, speak, stopSpeaking };
}
