import { AiAvatarNames, AiVoices, aiAvatars } from "@src/Shared/const";
import OpenAI from "openai";
import { useRef, useState } from "react";

interface useTTSProps {
  isMute: boolean;
  text: string;
  aiAvatarName?: AiAvatarNames;
}
//@ts-ignore
export const useTTS = ({ isMute, text, aiAvatarName }: useTTSProps) => {
  const avatarVoice =
    aiAvatars.find((avatar) => avatar.name === aiAvatarName)?.voice ||
    AiVoices.DEFAULT;
  const [loading, setLoading] = useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement>();

  const key = import.meta.env.VITE_OPENAI_KEY;
  const openAI = new OpenAI({ apiKey: key, dangerouslyAllowBrowser: true });

  const playAudio = async (text: string) => {
    if (!isMute) {
      setLoading(true);
      const mp3 = await openAI.audio.speech.create({
        model: "tts-1",
        voice: avatarVoice,
        input: text,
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
      audioRef.current?.play();
    }
  };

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
    playAudio,
    stopAudio,
    isAvatarSpeaking,
  };
};
