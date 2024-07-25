import { useUser } from "@clerk/clerk-react";
import { UserCircleIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { AiAvatarNames } from "../const";

interface ChatMessageProps {
  aiAvatarName?: AiAvatarNames;
  text: string;
  isAIAgent: boolean;
  time: string;
  type: string;
  userName?: string | null;
}

const ChatMessage = ({
  text,
  isAIAgent,
  time,
  userName,
  aiAvatarName,
}: ChatMessageProps) => {
  const user = useUser();
  const formattedTime = new Date(time);
  const localTime = `${
    formattedTime.getHours() === 12 ? "12" : formattedTime.getHours() % 12
  }:${formattedTime.getMinutes()} ${
    formattedTime.getHours() >= 12 ? "PM" : "AM"
  }`;

  return (
    <div
      className={clsx("flex gap-1.5 my-2", { "flex-row-reverse": isAIAgent })}
    >
      <div className="h-full flex-col-reverse flex text-xs text-slate-500">
        {localTime}
      </div>
      <div>
        <div
          className={clsx("mb-1 flex gap-2 items-center", {
            "flex-row-reverse": !isAIAgent,
          })}
        >
          {isAIAgent ? (
            <img
              width={40}
              height={0}
              src="/assets/Loopers/LooperChip.png"
              alt=""
              className="rounded-full h-7 w-7"
            />
          ) : user.user?.imageUrl ? (
            <img className="rounded-full h-7 w-7" src={user.user?.imageUrl} />
          ) : (
            <UserCircleIcon className="-ml-0.5 h-7 w-7 text-slate-500" />
          )}
          <div className="text-sm font-medium">
            {isAIAgent
              ? `Looper ${aiAvatarName || AiAvatarNames.DEFAULT}`
              : userName}
          </div>
        </div>
        <div
          className={clsx(
            "max-w-96 rounded-b-xl p-1.5 text-xs whitespace-pre-wrap",
            isAIAgent
              ? "rounded-tr-xl bg-white-50"
              : "rounded-tl-xl bg-main-color-900 text-white-50"
          )}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
