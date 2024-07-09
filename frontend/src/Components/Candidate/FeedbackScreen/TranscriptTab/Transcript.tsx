import { useUser } from "@clerk/clerk-react";
import ChatMessage from "@src/Shared/ChatMessage/ChatMessage";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";

const Transcript = () => {
  const messages = useSelector(
    (state: IRootState) => state.session.conversations
  );
  const clerkUser = useUser();

  return (
    <>
      <div className="font-bold text-3xl border border-solid border-t-0 border-l-0 border-r-0 pb-3 mb-4 flex flex-col w-full">
        Transcript
      </div>
      {/* <div className="h-52 bg-slate-100 flex justify-center items-center rounded-t-lg flex-col w-full">
        Place for video here
      </div> */}
      <div>
        <div className="flex-col rounded-3xl border border-solid justify-between flex bg-main-color-50 overflow-scroll p-4 h-[90vh]">
          {messages.map((message, idx) => (
            <div key={idx}>
              {message.role === "assistant" ? (
                <div className="flex">
                  <ChatMessage
                    text={message.value}
                    isAIAgent={true}
                    time={message.time}
                    type={message.type}
                  />
                </div>
              ) : message.role === "user" ? (
                <div className="flex flex-row-reverse">
                  <ChatMessage
                    text={message.value}
                    isAIAgent={false}
                    time={message.time}
                    type={message.type}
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
    </>
  );
};

export default Transcript;
