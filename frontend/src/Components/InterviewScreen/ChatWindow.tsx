import { useSelector, useDispatch } from "react-redux";
import { MicrophoneIcon } from "@heroicons/react/20/solid";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";
import { IRootState } from "@src/app/store";
import { addMessage } from "@src/app/features/sessionSlice";
import { useState } from "react";
import { useState } from "react";
import useSpeechToText from "./speech";
import { useUser } from "@clerk/clerk-react";
import ChatMessage from "@src/Shared/ChatMessage/ChatMessage";
import usePreptor from "../Preptor/Preptor";

interface ChatMessageProps {
  text: string;
  isAIAgent: boolean;
  time: string;
  type: string;
}

const ChatWindow = () => {
  const messages = useSelector(
    (state: IRootState) => state.session.conversations
  );
  const clerkUser = useUser();
  const dispatch = useDispatch();
  const [inputMessage, setInputMessage] = useState("");
  const { isWaiting, getPreptorMessage } = usePreptor();

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const [microphoneActive, setMicrophoneActive] = useState(false);
  // const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl } =
  //   useReactMediaRecorder({
  //     audio: true,
  //     blobPropertyBag: {
  //       type: "audio/mpeg",
  //     },
  //   });

  const stopVoiceRecognition = () => {
    setInputMessage(transcript);
    stopListening();
  const { isWaiting, getPreptorMessage } = usePreptor();

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const [microphoneActive, setMicrophoneActive] = useState(false);
  // const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl } =
  //   useReactMediaRecorder({
  //     audio: true,
  //     blobPropertyBag: {
  //       type: "audio/mpeg",
  //     },
  //   });

  const stopVoiceRecognition = () => {
    setInputMessage(transcript);
    stopListening();
  };

  const onRecordClick = () => {
    // microphoneActive ? stopRecording() : startRecording();
    isListening ? stopVoiceRecognition() : startListening();
    setMicrophoneActive(!microphoneActive);
  };

  // const onDeleteAudio = () => {
  //   clearBlobUrl();
  const onRecordClick = () => {
    // microphoneActive ? stopRecording() : startRecording();
    isListening ? stopVoiceRecognition() : startListening();
    setMicrophoneActive(!microphoneActive);
  };

  // const onDeleteAudio = () => {
  //   clearBlobUrl();
  // };

  const sendMessage = (inputValue?: string, role: string = "user") => {
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    const message = inputValue ? inputValue : inputMessage;
    dispatch(
      addMessage({
        value: message,
        type: "text",
        role: role,
        time: timeNow,
      })
    );
    setInputMessage("");
    if (role === "user") {
      getPreptorMessage(message);
    }
  };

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
              {isAIAgent ? "Preptor" : userName}
            </div>
          </div>
          <div
            className={clsx(
              "max-w-80 rounded-b-xl p-1.5 text-xs whitespace-pre-wrap",
              isAIAgent
                ? "rounded-tr-xl bg-white-50"
                : "rounded-tl-xl bg-main-color-900 text-white-50"
            )}
          >
            {text}
          </div>
        </div>
      </div>

  return (
    <div className="w-[45%] ms-4 flex-col rounded-3xl border border-solid h-full justify-between flex bg-main-color-50">
      <div className="overflow-scroll p-4 bg-main-color-50 rounded-t-3xl">
        {messages.map((message, idx) => (
          <div key={idx}>
            {message.role === "AI" ? (
              <div className="flex">
                <ChatMessage
                  text={message.value}
                  isAIAgent={true}
                  time={message.time}
                  type={message.type}
                />
              </div>
            ) : (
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
            )}
          </div>
        ))}
        <div>
          {isWaiting ? (
            <div className="flex">
              <ChatMessage
                text={"typing...                       "}
                isAIAgent={true}
                time={""}
                type={"text"}
              />
            </div>
          ) : (
            <div />
          )}
        </div>
        <div>
          {isWaiting ? (
            <div className="flex">
              <ChatMessage
                text={"typing...                       "}
                isAIAgent={true}
                time={""}
                type={"text"}
              />
            </div>
          ) : (
            <div />
          )}
        </div>
      </div>
      <div>
        <div className="flex  flex-row gap-3 py-2 px-4 justify-around bg-main-color-100">
          <Button
            title="Give Me A New Question"
            onClick={() => {
              sendMessage("Give Me A New Question");
            }}
          />
          <Button
            title="Give An Example"
            onClick={() => {
              sendMessage("Give me an Example");
            }}
          />
          <Button
            title="Give A Hint"
            onClick={() => {
              sendMessage("Give me a Hint");
            }}
          />
        </div>
        <div className="pt-2 flex bg-white-50 px-4 pb-4 rounded-b-3xl items-center">
          <MicrophoneIcon
            className={clsx(
              "-ml-0.5 h-10 w-10 rounded-full p-1 me-2",
              microphoneActive
                ? "text-white-50 bg-main-color-900"
                : "border-main-color-900 text-main-color-900 border-2"
            )}
            onClick={onRecordClick}
          />
          {/* {microphoneActive ? (
            <div className="flex w-full">Recording</div>
          ) : mediaBlobUrl ? (
            <div className="flex items-center w-full my-1 me-4 ms-2">
              <audio
                src={mediaBlobUrl}
                controls
                // autoPlay
                loop
                className="flex w-full text-blue-400 h-6"
              />
              <TrashIcon
                className="ml-0.5 h-5 w-5 cursor-pointer"
                onClick={onDeleteAudio}
              />
            </div>
          ) : (
            <input
              className="block w-full rounded-md border-0 py-1.5 px-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-main-color-800 sm:text-sm sm:leading-6"
              placeholder="Type your message here"
              name="inputText"
              onChange={(e) => setInputMessage(e.target.value)}
              value={inputMessage}
              onKeyUp={(event) => {
                if (event.key === "Enter") {
                  sendMessage();
                }
              }}
            />
          )} */}
          <textarea
            rows={3}
            name="comment"
            id="comment"
            className="flex my-1 w-full resize-none border-0 bg-transparent py-1.5 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6"
            placeholder="Add your comment..."
            onChange={(e) => setInputMessage(e.target.value)}
            value={transcript ? inputMessage + transcript : inputMessage}
            value={transcript ? inputMessage + transcript : inputMessage}
            onKeyUp={(event) => {
              if (event.key === "Enter") {
                if (isListening) {
                  // This is a work around, it needs a proper fix later
                  stopVoiceRecognition();
                  setMicrophoneActive(!microphoneActive);
                  sendMessage(transcript);
                } else {
                  sendMessage();
                }
                if (isListening) {
                  // This is a work around, it needs a proper fix later
                  stopVoiceRecognition();
                  setMicrophoneActive(!microphoneActive);
                  sendMessage(transcript);
                } else {
                  sendMessage();
                }
              }
            }}
          />
          <Button
            StartIcon={PaperAirplaneIcon}
            className="rounded-full ms-2 pe-0"
            onClick={() => {
              // This is a work around, it needs a proper fix later
              if (isListening) {
                stopVoiceRecognition();
                setMicrophoneActive(!microphoneActive);
                sendMessage(transcript);
              } else {
                sendMessage();
              }
            }}
            onClick={() => {
              // This is a work around, it needs a proper fix later
              if (isListening) {
                stopVoiceRecognition();
                setMicrophoneActive(!microphoneActive);
                sendMessage(transcript);
              } else {
                sendMessage();
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
