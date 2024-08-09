import { useSelector, useDispatch } from "react-redux";
import { MicrophoneIcon } from "@heroicons/react/20/solid";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import useSpeechToText from "@src/Shared/Hooks/SpeechToText/speech";
import { useUser } from "@clerk/clerk-react";
import ChatMessage from "@src/Shared/ChatMessage/ChatMessage";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { getUTCNow } from "@src/Shared/Utils";
import { IRootState } from "@src/store/store";
import { addMessage } from "@src/store/features/sessionSlice";
import usePreptor from "../common/Preptor/Preptor2";
import AIAvatar from "@src/Shared/Components/AIAvatar/AIAvatar";
import { useTTS } from "@src/Shared/Hooks/TextToSpeech/TextToSpeech";
import { AiAvatarNames } from "@src/Shared/const";
import VideoScreenSharing from "@src/Shared/Components/VideoScreenSharing/VideoScreenSharing";

const LOOPER_NAME = AiAvatarNames.CHIP;

const ChatWindow = () => {
  const messages = useSelector(
    (state: IRootState) => state.session.conversations
  );
  const sessionId = useSelector((state: IRootState) => state.session.id);
  const isInterviewStart = messages.length > 1;
  const [isMute, setIsMute] = useState(false);

  // const { isAvatarSpeaking, stopAvatarSpeaking, pause } = useAISpeaker({
  //   ...messages[messages.length - 1],
  //   isMute,
  // });

  const clerkUser = useUser();
  const dispatch = useDispatch();
  const [inputMessage, setInputMessage] = useState("");
  const { isWaiting, getPreptorMessage, latestSummary } = usePreptor();
  const {
    stopAudio,
    loading: ttsLoading,
    isAvatarSpeaking,
  } = useTTS({
    summary: latestSummary,
    isMute,
    aiAvatarName: LOOPER_NAME,
  });

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const [microphoneActive, setMicrophoneActive] = useState(false);
  const messageRef = useRef<any>();
  // const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl } =
  //   useReactMediaRecorder({
  //     audio: true,
  //     blobPropertyBag: {
  //       type: "audio/mpeg",
  //     },
  //   });

  const scrollToBottom = () => {
    messageRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isWaiting]);

  const stopVoiceRecognition = () => {
    setInputMessage(inputMessage + transcript);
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

  const sendMessage = (inputValue?: string, role: string = "user") => {
    const timeNow = getUTCNow();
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
    const event = {
      name: "Send Message",
      type: "BUTTON_CLICK",
      timestamp: timeNow,
      details: `Button with title Send Message was clicked.`,
    };
    logEvents(event, sessionId);
  };

  const onClickMute = () => {
    setIsMute(true);
    if (isAvatarSpeaking) {
      // stopAvatarSpeaking();
      stopAudio();
    }
    const event = {
      name: "Mute ",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: `Button with title onClickMute was clicked.`,
    };
    logEvents(event, sessionId);
  };

  const clickSend = () => {
    if (isListening) {
      sendMessage(inputMessage + transcript);
      stopListening();
      setMicrophoneActive(!microphoneActive);
    } else {
      sendMessage();
    }
  };

  return (
    <div className="flex-col rounded-3xl border border-solid h-full justify-between flex bg-main-color-50 w-full">
      <AIAvatar
        aiAvatarName={LOOPER_NAME}
        isAIAvatarSpeaking={isAvatarSpeaking}
        stopAvatarSpeaking={stopAudio}
        interviewStart={isInterviewStart}
        isMute={isMute}
        onClickMute={onClickMute}
        ttsLoading={ttsLoading}
        hasToggleVideoScreenSharing={true}
        onClickUnMute={() => {
          setIsMute(false);
          const event = {
            name: "UnMute",
            type: "BUTTON_CLICK",
            timestamp: new Date().toISOString(),
            details: `Button with title onClickUnMute was clicked.`,
          };
          logEvents(event, sessionId);
        }}
      />
      <VideoScreenSharing />
      <div className="overflow-y-scroll p-4 bg-main-color-50 h-full">
        {messages.map((message, idx) => (
          <div key={idx}>
            {message.role === "assistant" ? (
              <div className="flex">
                <ChatMessage
                  aiAvatarName={LOOPER_NAME}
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
        <div ref={messageRef}>
          {isWaiting ? (
            <div className="flex">
              <ChatMessage
                text={"typing...                       "}
                isAIAgent={true}
                time={getUTCNow()}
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
          {/* <Button
            title="Give Me A New Question"
            onClick={() => {
              sendMessage("Give Me A New Question");
            }}
          /> */}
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
          <button
            disabled={isWaiting || ttsLoading}
            style={{ color: "GrayText" }}
            className="text-black-500 cursor-pointer"
            onClick={() => {
              // pause();
              stopAudio();
              onRecordClick();
              const event = {
                name: "MicrophoneIcon ",
                type: "BUTTON_CLICK",
                timestamp: new Date().toISOString(),
                details: `Button with title MicrophoneIcon was clicked.`,
              };
              logEvents(event, sessionId);
            }}
          >
            <MicrophoneIcon
              className={clsx("-ml-0.5 h-10 w-10 rounded-full p-1 me-2", {
                [microphoneActive
                  ? "text-white-50 bg-main-color-900"
                  : "border-main-color-900 text-main-color-900 border-2"]: !(
                  isWaiting || ttsLoading
                ),
              })}
            />
          </button>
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
            className={clsx(
              "flex my-1 w-full resize-none border-0 bg-transparent py-1.5 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6",
              { "bg-black-100": isListening }
            )}
            placeholder="Add your comment..."
            onChange={(e) => setInputMessage(e.target.value)}
            value={transcript ? inputMessage + transcript : inputMessage}
            disabled={isListening}
            onKeyUp={(event) => {
              if (event.key === "Enter") {
                clickSend();
              }
            }}
          />
          <Button
            StartIcon={PaperAirplaneIcon}
            className="rounded-full ms-2 pe-0"
            onClick={clickSend}
            disabled={isWaiting || ttsLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
