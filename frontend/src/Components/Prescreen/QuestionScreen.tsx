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

const mock = [
  {
    q_id: "1",
    type: "resume_based",
    question:
      "Can you describe a project where you leveraged both frontend and backend technologies? Specifically, how did you integrate React and TypeScript on the frontend with backend services?",
  },
  {
    q_id: "2",
    type: "resume_based",
    question:
      "During your time at Vanguard, you contributed to AI model management. Can you explain a challenging issue you encountered in this domain and how you resolved it?",
  },
  {
    q_id: "3",
    type: "resume_based",
    question:
      "You have experience with CloudFormation and AWS. Can you detail a specific instance where you used CloudFormation for infrastructure deployment and the benefits it provided over other methods?",
  },
  {
    q_id: "4",
    type: "resume_based",
    question:
      "At TikTok, you led multiple projects in the Creator Management and Monetization teams. Can you give an example of a project where you had to coordinate with multiple teams, and how you ensured successful communication and collaboration?",
  },
  {
    q_id: "5",
    type: "resume_based",
    question:
      "Can you describe a project where you used one of the major cloud providers (AWS, Azure, OCI, or GCP) to design and implement a network system? What were the key challenges you faced and how did you address them?",
  },
  {
    q_id: "6",
    type: "resume_based",
    question:
      "Could you share an example of a time when you developed self-service tooling or mechanisms to troubleshoot low-level networking issues? How did these tools improve the operational efficiency and user experience for your team?",
  },
  {
    q_id: "7",
    type: "resume_based",
    question:
      "In your experience, how have you approached scaling and maintaining critical network services to ensure reliability and observability? Can you provide a specific instance where you successfully scaled a network service without causing downtime?",
  },
  {
    q_id: "8",
    type: "resume_based",
    question:
      "Stripe emphasizes onboarding new engineers and sharing knowledge through brown bag sessions. Can you discuss a time when you onboarded a new engineer or conducted a knowledge-sharing session? What strategies did you use to ensure the information was effectively communicated and understood?",
  },
];

interface QuestionScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const expiry = 10;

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
    setMicrophoneActive(false);
  };

  const onExpire = useCallback(() => {
    setTimerOver(true);
    setMicrophoneActive(false);
    stopVoiceRecognition();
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

  const sendMessage = () => {
    setTimerOver(true);
    setMicrophoneActive(false);
    stopVoiceRecognition();
  };

  return (
    <div className="mx-8 mt-4">
      <div className="flex  items-center justify-between mb-4">
        <div className="text-2xl font-semibold ">Prescreen Interview</div>
        <Timer seconds={SECONDS} minutes={MINUTES} />
      </div>
      <div className="overflow-hidden rounded-lg bg-white-50 shadow">
        <div className="px-4 py-5">
          <div>
            {currentQuestion}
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
