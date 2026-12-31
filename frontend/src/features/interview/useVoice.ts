import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useAppConfig } from "@/api/queries";
import { ApiError, authHeaders, toApiError } from "@/lib/api";
import { apiUrl } from "@/lib/config";

const PREF_KEY = "voice-prefs";
const ENABLED_KEY = "voice-enabled";
const SILENCE_MS = 1400; // server dictation stops after this much quiet following speech
const MAX_RECORD_MS = 120_000;
const MAX_TTS_CHARS = 4000;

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

// Voice on/off (dictation and read-aloud together), shared by every useVoice on the page and across tabs.
const enabledListeners = new Set<() => void>();

function readVoiceEnabled(): boolean {
  try {
    return localStorage.getItem(ENABLED_KEY) !== "0";
  } catch {
    return true;
  }
}

function subscribeVoiceEnabled(cb: () => void) {
  enabledListeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === ENABLED_KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    enabledListeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setVoiceEnabled(on: boolean) {
  try {
    localStorage.setItem(ENABLED_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  enabledListeners.forEach((cb) => cb());
}

/** Whether voice features are on in this browser (default on). */
export function useVoiceEnabled(): boolean {
  return useSyncExternalStore(subscribeVoiceEnabled, readVoiceEnabled, () => true);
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

const canRecord = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

export interface UseVoiceOptions {
  /** Called with the full dictated text so far (final + interim) while listening. */
  onTranscript?: (text: string) => void;
  /** Interviewer (persona key) whose voice reads replies aloud (server speech only), e.g. "chip". */
  persona?: string;
}

/**
 * Voice input and read-aloud. With server speech (speechMode "local" or "elevenlabs"), audio is recorded
 * here and transcribed by the server, and replies are spoken in the interviewer's own voice: "local" runs
 * Whisper + Kokoro on the server (nothing leaves the machine), "elevenlabs" relays to ElevenLabs.
 * Otherwise, or once the daily voice allowance is used up, the browser's Web Speech API and
 * speechSynthesis are used. The read-aloud setting is remembered in localStorage.
 */
export function useVoice({ onTranscript, persona }: UseVoiceOptions = {}) {
  const { data: config } = useAppConfig();
  const [quotaHit, setQuotaHit] = useState(false);
  const speechMode = config?.speechMode ?? "browser";
  const serverSpeech = (speechMode === "local" || speechMode === "elevenlabs") && !quotaHit;
  const local = serverSpeech && speechMode === "local";
  const elevenlabs = serverSpeech && speechMode === "elevenlabs";
  const Ctor = recognitionCtor();
  const enabled = useVoiceEnabled();
  const canListen = enabled && (serverSpeech ? canRecord() : !!Ctor);
  const canSpeak = enabled && (serverSpeech || (typeof window !== "undefined" && !!window.speechSynthesis));
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readAloud, setReadAloudState] = useState(() => loadVoicePrefs().readAloud);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const stopRecordingRef = useRef<(() => void) | null>(null);
  const audioRef = useRef<{ el: HTMLAudioElement; url: string } | null>(null);
  const ttsAbort = useRef<AbortController | null>(null);
  const baseRef = useRef("");
  const transcriptRef = useRef(onTranscript);
  transcriptRef.current = onTranscript;

  // Server speech errors: past the daily allowance (429 speech_quota), switch to the browser's own voice
  // features for the rest of this page; the message says voice resets tomorrow and typing still works.
  const reportServerError = useCallback((e: unknown, fallback: string) => {
    if (e instanceof ApiError && e.code === "speech_quota") setQuotaHit(true);
    setError(e instanceof Error ? e.message : fallback);
  }, []);

  const stopSpeaking = useCallback(() => {
    ttsAbort.current?.abort();
    if (audioRef.current) {
      audioRef.current.el.pause();
      URL.revokeObjectURL(audioRef.current.url);
      audioRef.current = null;
    }
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }, []);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
    stopRecordingRef.current?.();
  }, []);

  const startBrowserListening = useCallback(() => {
    if (!Ctor) return;
    const rec = new Ctor();
    rec.continuous = false; // stops automatically after a pause
    rec.interimResults = true;
    rec.lang = navigator.language || "en-US";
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
  }, [Ctor]);

  const startServerListening = useCallback(async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError("Microphone access was blocked.");
      return;
    }
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let heard = false;
    let quietSince = performance.now();
    let raf = 0;
    const started = performance.now();

    const stop = () => {
      cancelAnimationFrame(raf);
      if (recorder.state !== "inactive") recorder.stop();
    };
    // Stop after a pause once the candidate has said something, like the browser recognizer does.
    const watch = () => {
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += s * s;
      const now = performance.now();
      if (Math.sqrt(sum / samples.length) > 0.02) {
        heard = true;
        quietSince = now;
      }
      if ((heard && now - quietSince > SILENCE_MS) || now - started > MAX_RECORD_MS) return stop();
      raf = requestAnimationFrame(watch);
    };

    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
      stopRecordingRef.current = null;
      setListening(false);
      if (!heard || !chunks.length) return;
      setTranscribing(true);
      try {
        const form = new FormData();
        form.append("audio", new Blob(chunks, { type: recorder.mimeType }), "answer.webm");
        const res = await fetch(apiUrl("/speech/transcribe"), { method: "POST", body: form, headers: await authHeaders() });
        if (!res.ok) throw await toApiError(res);
        const { text } = (await res.json()) as { text: string };
        if (text) transcriptRef.current?.(`${baseRef.current}${text}`.trimStart());
      } catch (e) {
        reportServerError(e, "Couldn't transcribe that recording.");
      } finally {
        setTranscribing(false);
      }
    };
    stopRecordingRef.current = stop;
    recorder.start();
    setListening(true);
    raf = requestAnimationFrame(watch);
  }, [reportServerError]);

  const startListening = useCallback(
    (existingText = "") => {
      if (!canListen) {
        setError(serverSpeech ? "This browser can't record audio." : "Voice input isn't supported in this browser. Try Chrome or Edge.");
        return;
      }
      stopSpeaking();
      setError(null);
      baseRef.current = existingText ? `${existingText.trimEnd()} ` : "";
      if (serverSpeech) void startServerListening();
      else startBrowserListening();
    },
    [canListen, serverSpeech, stopSpeaking, startServerListening, startBrowserListening],
  );

  const speak = useCallback(
    (markdown: string) => {
      if (!canSpeak || !readAloud) return;
      const text = speakableText(markdown).slice(0, MAX_TTS_CHARS);
      if (!text) return;
      stopSpeaking();
      if (!serverSpeech) {
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
        return;
      }
      const ctrl = new AbortController();
      ttsAbort.current = ctrl;
      void (async () => {
        try {
          const res = await fetch(apiUrl("/speech/synthesize"), {
            method: "POST",
            signal: ctrl.signal,
            headers: { "Content-Type": "application/json", ...(await authHeaders()) },
            body: JSON.stringify({ text, voice: persona ?? null }),
          });
          if (!res.ok) throw await toApiError(res);
          const url = URL.createObjectURL(await res.blob());
          if (ctrl.signal.aborted) return URL.revokeObjectURL(url);
          const el = new Audio(url);
          audioRef.current = { el, url };
          el.onended = () => {
            URL.revokeObjectURL(url);
            if (audioRef.current?.el === el) audioRef.current = null;
          };
          await el.play();
        } catch (e) {
          if (!ctrl.signal.aborted) reportServerError(e, "Couldn't play the reply.");
        }
      })();
    },
    [canSpeak, readAloud, serverSpeech, persona, stopSpeaking, reportServerError],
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && stopSpeaking();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSpeak, stopSpeaking]);

  useEffect(
    () => () => {
      recRef.current?.stop();
      stopRecordingRef.current?.();
      stopSpeaking();
    },
    [stopSpeaking],
  );

  // Turning voice off stops anything in progress.
  useEffect(() => {
    if (enabled) return;
    recRef.current?.stop();
    stopRecordingRef.current?.();
    stopSpeaking();
  }, [enabled, stopSpeaking]);

  return { enabled, canListen, canSpeak, listening, transcribing, serverSpeech, local, elevenlabs, error, startListening, stopListening, readAloud, setReadAloud, speak, stopSpeaking };
}
