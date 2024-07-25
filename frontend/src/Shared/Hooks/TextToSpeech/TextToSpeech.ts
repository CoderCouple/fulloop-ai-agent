import { AiAvatarNames, AiVoices, aiAvatars } from "@src/Shared/const";
import OpenAI from "openai";
import { useEffect, useRef, useState } from "react";

interface useTTSProps {
  isMute: boolean;
  summary: string;
  aiAvatarName?: AiAvatarNames;
}

export const useTTS = ({ isMute, summary, aiAvatarName }: useTTSProps) => {
  const avatarVoice =
    aiAvatars.find((avatar) => avatar.name === aiAvatarName)?.voice ||
    AiVoices.DEFAULT;
  const [loading, setLoading] = useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement>();

  const key = import.meta.env.VITE_OPENAI_KEY;
  const openAI = new OpenAI({ apiKey: key, dangerouslyAllowBrowser: true });

  const getAudio = async (message: string) => {
    setLoading(true);
    const mp3 = await openAI.audio.speech.create({
      model: "tts-1",
      voice: avatarVoice,
      input: message,
    });
    setLoading(false);

    const blob = new Blob([await mp3.arrayBuffer()], { type: "audio/mpeg" });
    const objectUrl = URL.createObjectURL(blob);
    const _audio = new Audio(objectUrl);
    audioRef.current = _audio;
  };

  const playAudio = () => {
    audioRef.current?.play();
  };

  useEffect(() => {
    const setAudio = async () => {
      if (!isMute && !!summary) {
        setLoading(true);
        const mp3 = await openAI.audio.speech.create({
          model: "tts-1",
          voice: avatarVoice,
          input: summary,
        });

        const blob = new Blob([await mp3.arrayBuffer()], {
          type: "audio/mpeg",
        });
        const objectUrl = URL.createObjectURL(blob);
        const _audio = new Audio(objectUrl);
        audioRef.current = _audio;
        audioRef.current?.play();
        setIsAvatarSpeaking(true);
        setLoading(false);
      }
    };
    setAudio();
  }, [summary]);

  const stopAudio = () => {
    setIsAvatarSpeaking(false);
    if (audioRef.current?.currentTime) {
      audioRef.current.currentTime = 0;
    }
    audioRef.current?.pause();
  };
  if (audioRef.current) {
    audioRef.current.onended = () => {
      setIsAvatarSpeaking(false);
    };
  }

  return {
    loading,
    getAudio,
    playAudio,
    stopAudio,
    isAvatarSpeaking,
  };
};
