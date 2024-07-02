import { useUser } from "@clerk/clerk-react";
import ChatMessage from "@src/Shared/ChatMessage/ChatMessage";
interface TranscriptTabProps {
  messages: {
    value: string;
    role: string;
    time: string;
  }[];
}

const TranscriptTab = ({ messages }: TranscriptTabProps) => {
  // const messages = MessagesMock;
  const clerkUser = useUser();
  return (
    <div className="flex w-full">
      <div className="flex-col w-full rounded-md border border-solid justify-between flex bg-main-color-50 overflow-scroll p-4 h-[55vh]">
        {messages.map((message, idx) => (
          <div key={idx}>
            {message.role === "assistant" ? (
              <div className="flex">
                <ChatMessage
                  text={message.value}
                  isAIAgent={true}
                  time={message.time}
                  type="Text"
                />
              </div>
            ) : message.role === "user" ? (
              <div className="flex flex-row-reverse">
                <ChatMessage
                  text={message.value}
                  isAIAgent={false}
                  time={message.time}
                  type="Text"
                  userName={
                    clerkUser.user?.firstName || clerkUser.user?.username
                  }
                />
              </div>
            ) : (
              <div />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TranscriptTab;
