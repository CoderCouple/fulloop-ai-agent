import { Message } from "@src/store/features/sessionSlice";
import { useEffect, useState } from "react";

export function getVoices(): SpeechSynthesisVoice[] {
  let voices = speechSynthesis.getVoices();
  if (!voices.length) {
    let utterance = new SpeechSynthesisUtterance("");
    speechSynthesis.speak(utterance);
    voices = speechSynthesis.getVoices();
  }
  return voices;
}

export function speak(
  text: string,
  voice: SpeechSynthesisVoice,
  rate: number,
  pitch: number,
  volume: number
): void {
  let speakData = new SpeechSynthesisUtterance();
  speakData.volume = volume;
  speakData.rate = rate;
  speakData.pitch = pitch;
  speakData.text = text;
  speakData.lang = "en-US";
  speakData.voice = voice;
  speechSynthesis.speak(speakData);
}

export function resume(): void {
  if (speechSynthesis.paused) {
    speechSynthesis.resume();
  }
}

export function restart(
  text: string,
  voice: SpeechSynthesisVoice,
  rate: number,
  pitch: number,
  volume: number
): void {
  speechSynthesis.cancel(); // Stop any current speech
  speak(text, voice, rate, pitch, volume); // Start speaking with the provided parameters
}

interface AiSpeakerProps extends Message {
  isMute: boolean;
}

export const useAISpeaker = ({ value, role, isMute }: AiSpeakerProps) => {
  const [utterance, setUtterence] = useState<SpeechSynthesisUtterance>();
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);

  const stopAvatarSpeaking = () => {
    setIsAvatarSpeaking(false);
    speechSynthesis.cancel();
  };

  function pause(): void {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause();
      setIsAvatarSpeaking(false);
    }
  }

  useEffect(() => {
    if (!isMute) {
      const synth = window.speechSynthesis;
      const u = new SpeechSynthesisUtterance(value);
      setUtterence(u);
      if (role === "assistant") {
        setIsAvatarSpeaking(true);
        synth.speak(u);
      }

      u.onend = () => {
        setIsAvatarSpeaking(false);
      };
      return () => {
        synth.cancel();
      };
    }
  }, [value]);

  return { utterance, isAvatarSpeaking, stopAvatarSpeaking, pause };
};
