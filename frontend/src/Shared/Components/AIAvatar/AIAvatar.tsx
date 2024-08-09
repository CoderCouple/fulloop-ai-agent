import {
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  StopCircleIcon,
} from "@heroicons/react/20/solid";
import Button from "@src/Shared/Button/Button";
import { AiAvatarNames, aiAvatars } from "@src/Shared/const";
import { setIsVideoScreenSharingOn } from "@src/store/features/sessionSlice";
import { IRootState } from "@src/store/store";
import clsx from "clsx";
import { useDispatch, useSelector } from "react-redux";

interface AIAvatarProps {
  aiAvatarName?: AiAvatarNames;
  isAIAvatarSpeaking: boolean;
  stopAvatarSpeaking: () => void;
  interviewStart?: boolean;
  isMute: boolean;
  onClickMute: () => void;
  onClickUnMute: () => void;
  ttsLoading?: boolean;
  hasToggleVideoScreenSharing?: boolean;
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
  hasToggleVideoScreenSharing,
}: AIAvatarProps) => {
  const looperName = aiAvatarName ?? AiAvatarNames.DEFAULT;
  const imgSrc =
    aiAvatars.find((avatar) => avatar.name === looperName)?.image || "";
  const dispatch = useDispatch();
  const isVideoScreenSharingOn = useSelector(
    (state: IRootState) => state.session.isVideoScreenSharingOn
  );

  return (
    <div className="px-4 py-2 bg-main-color-800 rounded-t-3xl flex items-center gap-2 justify-between">
      <div className="gap-2 flex items-center justify-center">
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
      <div>
        {hasToggleVideoScreenSharing && (
          <Button
            title="Toggle Video/Screen Sharing"
            className="bg-primary-400 text-primary-900 hover:bg-white-200"
            onClick={() =>
              dispatch(setIsVideoScreenSharingOn(!isVideoScreenSharingOn))
            }
          />
        )}
      </div>
    </div>
  );
};

export default AIAvatar;
