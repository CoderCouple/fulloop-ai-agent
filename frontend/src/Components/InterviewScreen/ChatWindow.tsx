import { useSelector, useDispatch } from "react-redux";
import { MicrophoneIcon, UserCircleIcon } from "@heroicons/react/20/solid";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";
import { IRootState } from "@src/app/store";
import { addMessage } from "@src/app/features/sessionSlice";
import { useEffect, useState } from "react";
import useSpeechToText from "./speech";
import OpenAI from "openai";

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
  const userName = useSelector((state: IRootState) => state.user.name);
  const dispatch = useDispatch();
  const [inputMessage, setInputMessage] = useState("");

  //Preptor code
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [assistantId, setAssistantId] = useState<string>("");
  const [thread, setThread] = useState<any>(null);
  const [openai, setOpenai] = useState<any>(null);

  useEffect(() => {
    initChatBot();
  }, []);

  const initChatBot = async () => {
    const openai = new OpenAI({
      // This is just for testing, we have to remove it from here before deployment
      apiKey: "***REMOVED***",
      dangerouslyAllowBrowser: true,
    });

    // Create a thread
    const thread = await openai.beta.threads.create();

    setOpenai(openai);
    setAssistantId("asst_YM9H10swd0wuqKJTCyMDF9GG");
    setThread(thread);
  };

  // const handleSendAction = () => {
  //   if (isListening) {
  //     onRecordClick();
  //   }
  //   sendMessage();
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

  const getPreptorMessage = async (message: any) => {
    // Send a message to the thread
    await openai.beta.threads.messages.create(thread.id, {
      role: "user",
      content: message,
    });

    // Run the assistant
    const run = await openai.beta.threads.runs.create(thread.id, {
      assistant_id: assistantId,
    });

    // Create a response
    let response = await openai.beta.threads.runs.retrieve(thread.id, run.id);

    // Wait for the response to be ready
    while (response.status === "in_progress" || response.status === "queued") {
      setIsWaiting(true);
      await new Promise((resolve) => setTimeout(resolve, 5000));
      response = await openai.beta.threads.runs.retrieve(thread.id, run.id);
    }

    setIsWaiting(false);

    // Get the messages for the thread
    const messageList = await openai.beta.threads.messages.list(thread.id);

    // Find the last message for the current run
    const lastMessage = messageList.data
      .filter(
        (message: any) =>
          message.run_id === run.id && message.role === "assistant"
      )
      .pop();

    // Print the last message coming from the assistant
    if (lastMessage) {
      sendMessage(lastMessage.content[0]["text"].value, "AI");
    }
  };

  //Preptor code ends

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
  // };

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

  return (
    <div className="w-[45%] ms-4 flex-col rounded-3xl border border-solid h-full justify-between flex">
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
                />
              </div>
            )}
          </div>
        ))}
        <div>
          {isWaiting ? (
            <div className="flex">
              <ChatMessage
                text={"typing..."}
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
        <div className="pt-2 flex bg-white px-4 pb-4 rounded-b-3xl items-center">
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
          />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
