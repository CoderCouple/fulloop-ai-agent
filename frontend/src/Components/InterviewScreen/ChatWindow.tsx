import { UserCircleIcon } from "@heroicons/react/20/solid";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";

const messages = [
  {
    message: "Hi Peter",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message: "Hi",
    time: "05:09",
    isAIAgent: false,
  },
  {
    message: "Hi Peter Parker, is your task done?",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    time: "05:09",
    isAIAgent: false,
  },
  {
    message: "Hi Peter",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message: "Hi",
    time: "05:09",
    isAIAgent: false,
  },
  {
    message: "Hi Peter Parker, is your task done?",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    time: "05:09",
    isAIAgent: false,
  },
  {
    message: "Hi Peter",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message: "Hi",
    time: "05:09",
    isAIAgent: false,
  },
  {
    message: "Hi Peter Parker, is your task done?",
    time: "05:09",
    isAIAgent: true,
  },
  {
    message:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    time: "05:09",
    isAIAgent: false,
  },
];

interface ChatMessageProps {
  text: string;
  isAIAgent: boolean;
  time: string;
}

const ChatWindow = () => {
  const ChatMessage = ({ text, isAIAgent, time }: ChatMessageProps) => {
    return (
      <div className={clsx("flex gap-1.5", { "flex-row-reverse": isAIAgent })}>
        <div className="h-full flex-col-reverse flex text-xs text-slate-500">
          {time}
        </div>
        <div>
          <div
            className={clsx("mb-1 flex gap-2 items-center", {
              "flex-row-reverse": !isAIAgent,
            })}
          >
            <UserCircleIcon className="-ml-0.5 h-7 w-7 text-slate-500" />
            <div className="text-sm font-medium">
              {isAIAgent ? "Preptor" : "Shreyas"}
            </div>
          </div>
          <div
            className={clsx(
              "max-w-60  rounded-b-xl p-1.5 text-xs",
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

  return (
    <div className="w-1/3 ms-4 flex-col rounded-3xl border border-solid h-full justify-between flex">
      <div className="overflow-scroll p-4 bg-main-color-50 rounded-t-3xl">
        {messages.map((message, idx) => (
          <div key={idx}>
            {message.isAIAgent ? (
              <div className="flex">
                <ChatMessage
                  text={message.message}
                  isAIAgent={message.isAIAgent}
                  time={message.time}
                />
              </div>
            ) : (
              <div className="flex flex-row-reverse">
                <ChatMessage
                  text={message.message}
                  isAIAgent={message.isAIAgent}
                  time={message.time}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <div>
        <div className="flex  flex-row gap-3 py-2 px-4 justify-around bg-main-color-100">
          <Button title="Give An Example" />
          <Button title="Give A Hint" />
        </div>
        <div className="pt-2 flex bg-white px-4 pb-4 rounded-b-3xl">
          <input
            className="block w-full rounded-md border-0 py-1.5 px-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-main-color-800 sm:text-sm sm:leading-6"
            placeholder="Type your message here"
          />
          <Button
            StartIcon={PaperAirplaneIcon}
            className="rounded-full ms-2 pe-0"
          />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
