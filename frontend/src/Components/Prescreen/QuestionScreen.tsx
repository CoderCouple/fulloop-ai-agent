import Button from "@src/Shared/Button/Button";
import { useCallback, useEffect, useState } from "react";
import { STEP } from "./PrescreenConst";
import Timer from "@src/Components/Prescreen/Timer";
import useSpeechToText from "@src/Shared/Hooks/SpeechToText/speech";
import { MicrophoneIcon, PaperAirplaneIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { IRootState } from "@src/app/store";
import { useSelector } from "react-redux";
import { AnswerPostRequest, postAnswer } from "@src/api/API";
import AIAvatar from "../InterviewScreen/AIAvatar";
import { useTTS } from "@src/app/features/preScreenTTS";
import usePreptor from "./PreScreeningPreptor";

const mock = [
    {
      "q_id": "Q101",
      "type": "resume_based",
      "question": "Explain what are Intents? What are the main types of intents?"
    },
    {
      "q_id": "Q102",
      "type": "resume_based",
      "question": "What is MVVM, Explain the importance of view model in the architecture?"
    },
    {
      "q_id": "Q103",
      "type": "resume_based",
      "question": "What is the Activity lifecycle? Name top activity lifecycle methods in the order of execution when user navigates from one activity to another."
    },
    {
      "q_id": "Q104",
      "type": "resume_based",
      "question": "Explain the concept of state in composable and how do you implement it in kotlin/compose?"
    },
    {
      "q_id": "Q105",
      "type": "resume_based",
      "question": "What is Context? And what different types of contexts?"
    },
    {
      "q_id": "Q106",
      "type": "resume_based",
      "question": "What are ANRs and what are common causes of ANR?"
    },
    {
      "q_id": "Q107",
      "type": "resume_based",
      "question": "What is memory leak? What are the common causes that could lead to memory leaks? Also, what tools have you used in the past to capture memory leaks?"
    },
    {
      "q_id": "Q108",
      "type": "resume_based",
      "question": "What are the various Launch modes in android and how does it work?"
    },
    {
      "q_id": "Q109",
      "type": "resume_based",
      "question": "What is an activity versus fragment?"
    },
    {
      "q_id": "Q110",
      "type": "resume_based",
      "question": "Can you detail the design and implementation of the client-server data syncing framework you spearheaded? What were the main benefits of this framework?"
    },
    {
      "q_id": "Q111",
      "type": "resume_based",
      "question": "Can you explain the technical challenges you faced while enabling AR Shopping Experiences through camera filter lenses for the Snapchat app, and how you overcame them?"
    },
    {
      "q_id": "Q112",
      "type": "resume_based",
      "question": "Explain the background tasks and services you developed for downloading, caching, and compressing/decompressing files. What were the performance considerations you had to keep in mind?"
    },
    {
      "q_id": "Q113",
      "type": "resume_based",
      "question": "What has been the most challenging project or problem you’ve faced in your Android development career, and how did you solve it?"
    },
    {
      "q_id": "Q114",
      "type": "resume_based",
      "question": "What specific tasks did you handle related to filter lenses on Facebook, Messenger, and Instagram cameras? How did you ensure performance and efficiency in these features?"
    }
  ];

interface QuestionScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const { getPreptorMessage } = usePreptor();

const expiry = 60;

const QuestionScreen = ({ setPage }: QuestionScreenProps) => {
  const [answer, setAnswer] = useState("");
  const [microphoneActive, setMicrophoneActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timerOver, setTimerOver] = useState(false);
  const sessionId = useSelector((state: IRootState) => state.session.id);
  const isNextDisabled = !timerOver && !answer;

  const [seconds, setSeconds] = useState(expiry);

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const stopVoiceRecognition = () => {
    console.log({ transcript, answer });
    setAnswer(answer + transcript);
    stopListening();
  };

  const onRecordClick = () => {
    // microphoneActive ? stopRecording() : startRecording();
    isListening ? stopVoiceRecognition() : startListening();
    setMicrophoneActive(!microphoneActive);
  };

  // add useEffect to pull unanswered question

  const nextQuestion = () => {
    setCurrentQuestion((currentQuestion) => {
      if (currentQuestion + 1 === mock.length) {
        setPage(STEP.END_PAGE);
      }
      return currentQuestion + 1;
    });
    //Todo: remove ths logic out of here
    setMicrophoneActive(false);
    playAudio(mock[currentQuestion + 1].question);
  };

  const onExpire = useCallback(async () => {
    setTimerOver(true);
    setMicrophoneActive(false);
    stopVoiceRecognition();
    callSaveAnswerApi();
  }, [answer, transcript]);

  const onRestart = useCallback(() => {
    setSeconds(expiry);
  }, []);

  useEffect(() => {
    let interval: string | number | NodeJS.Timeout | undefined = undefined;
    interval = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds === 0) {
          return 0;
        }
        const newSeconds = prevSeconds + -1;
        if (newSeconds === 0) {
          onExpire();
        }
        return newSeconds;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [answer, transcript]);

  const TimeText = useCallback((time: number) => {
    const timeString = String(time);
    const formattedTime =
      timeString.length === 1 ? `0${timeString}` : timeString;

    if (time) {
      return formattedTime;
    }
    return "00";
  }, []);

  const SECONDS = TimeText(seconds);
  const MINUTES = TimeText(Math.floor(seconds / 60));

  // const { seconds, minutes, onRestart } = useTimer({
  //   expiryTimeStamp: 6,
  //   onExpire: useCallback(() => {
  //     setTimerOver(true);
  //     setMicrophoneActive(false);
  //     stopVoiceRecognition();
  //   }, [answer, transcript]),
  // });
  const onClickNextQuestion = () => {
    nextQuestion();
    onRestart();
    setTimerOver(false);
    setAnswer("");
    console.log({ isListening });
    if (isListening) {
      stopVoiceRecognition();
    }
  };

  // const sendMessage = () => {
  //   setTimerOver(true);
  //   setMicrophoneActive(false);
  //   stopVoiceRecognition();
  // };

  const sendMessage = async () => {
    stopVoiceRecognition();
    setTimerOver(true);
    setMicrophoneActive(false);
    callSaveAnswerApi();
    if (mock[currentQuestion].type !== "followup") {
      const followUpQuestion = await getPreptorMessage(mock[currentQuestion].question, answer + transcript);
      mock.splice(currentQuestion + 1, 0, {q_id: "followUp_" + mock[currentQuestion].q_id, type: "followup", question: followUpQuestion})
      console.log("FollowUp Q =" + followUpQuestion);
    }
  };

  const callSaveAnswerApi = async () => {
    const currentMock = mock[currentQuestion];
    const answerPostRequest: AnswerPostRequest = {
      candidateId: "12348",
      isFollowUpQuestion: false,
      questionId: currentMock.q_id,
      question: currentMock.question,
      answer: answer+transcript,
      jobId: "54321",
    };

    try {
      await postAnswer(answerPostRequest);
      console.log("Answer sent successfully");
    } catch (error) {
      console.error("Failed to send answer", error);
    }
  };

  const [isMute, setIsMute] = useState(false);
  const inputTextToSpeech = mock[currentQuestion].question;
  const {
    playAudio,
    stopAudio,
    isAvatarSpeaking,
  } = useTTS({isMute, text: inputTextToSpeech });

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



  return (
    <div className="mx-8 mt-4">
      <div className="flex  items-center justify-between mb-4">
        {/* <div className="text-2xl font-semibold ">Prescreen Interview</div> */}
        <AIAvatar
        isAIAvatarSpeaking={isAvatarSpeaking}
        stopAvatarSpeaking={stopAudio}
        interviewStart={true}
        isMute={isMute}
        onClickMute={onClickMute}
        ttsLoading={false}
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
        <Timer seconds={SECONDS} minutes={MINUTES} />
      </div>
      <div className="overflow-hidden rounded-lg bg-white-50 shadow">
        <div className="px-4 py-5">
          <div> 
            {mock[currentQuestion].question}
          </div>
          <div className="flex items-center">
            <button
              disabled={timerOver}
              style={{ color: "GrayText" }}
              className="text-black-500 cursor-pointer"
              onClick={() => {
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
                className={clsx(
                  "-ml-0.5 h-10 w-10 rounded-full p-1 me-2",
                  microphoneActive
                    ? "text-white-50 bg-main-color-900"
                    : "border-main-color-900 text-main-color-900 border-2"
                )}
              />
            </button>
            <textarea
              rows={4}
              className="block w-full rounded-md px-2 border-0 my-4 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-stone-400"
              defaultValue={""}
              placeholder="Add your answer here... "
              value={transcript ? answer + transcript : answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={timerOver || microphoneActive}
            />
            <div>
              <Button
                StartIcon={PaperAirplaneIcon}
                className="rounded-full ms-2 pe-0"
                // onClick={clickSend}
                onClick={sendMessage}
                disabled={timerOver}
              />
            </div>
          </div>
          <div className="flex w-full justify-end">
            <Button
              title="Next"
              onClick={onClickNextQuestion}
              disabled={isNextDisabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionScreen;
