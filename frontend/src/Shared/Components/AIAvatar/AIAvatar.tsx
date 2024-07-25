import {
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  StopCircleIcon,
} from "@heroicons/react/20/solid";
import { AiAvatarNames, aiAvatars } from "@src/Shared/const";
import clsx from "clsx";

interface AIAvatarProps {
  aiAvatarName?: AiAvatarNames;
  isAIAvatarSpeaking: boolean;
  stopAvatarSpeaking: () => void;
  interviewStart?: boolean;
  isMute: boolean;
  onClickMute: () => void;
  onClickUnMute: () => void;
  ttsLoading?: boolean;
}

const AIAvatar = ({
  isAIAvatarSpeaking,
  stopAvatarSpeaking,
  interviewStart,
  isMute,
  onClickMute,
  onClickUnMute,
  ttsLoading,
  aiAvatarName,
}: AIAvatarProps) => {
  const looperName = aiAvatarName ?? AiAvatarNames.DEFAULT;
  const imgSrc =
    aiAvatars.find((avatar) => avatar.name === looperName)?.image || "";

  return (
    <div className="px-4 py-2 bg-main-color-800 rounded-t-3xl flex items-center gap-2">
      <img
        width={40}
        height={0}
        src={imgSrc}
        alt=""
        className={clsx("rounded-full bg-white-50", {
          "animate-blinkingBg": isAIAvatarSpeaking && interviewStart,
        })}
      />
      {isMute ? (
        <SpeakerXMarkIcon
          onClick={onClickUnMute}
          className="h-7 w-7 text-white-50 cursor-pointer"
        />
      ) : (
        <SpeakerWaveIcon
          onClick={onClickMute}
          className="h-7 w-7 text-white-50 cursor-pointer"
        />
      )}
      {isAIAvatarSpeaking && interviewStart && (
        <>
          <StopCircleIcon
            className="h-7 w-7 text-white-50 cursor-pointer"
            onClick={stopAvatarSpeaking}
          />
          <div className="text-white-50">
            Looper {looperName} is speaking ...
          </div>
        </>
      )}
      {ttsLoading && <div className="text-white-50"> audio loading ...</div>}
    </div>
  );
};

export default AIAvatar;
