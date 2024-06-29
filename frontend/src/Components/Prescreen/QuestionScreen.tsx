import Button from "@src/Shared/Button/Button";
import { useCallback, useEffect, useRef, useState } from "react";
import { STEP } from "./PrescreenConst";
import Timer from "@src/Components/Prescreen/Timer";
import useSpeechToText from "@src/Shared/Hooks/SpeechToText/speech";
import { MicrophoneIcon, PaperAirplaneIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { IRootState } from "@src/app/store";
import { useSelector } from "react-redux";
import { AnswerPostRequest, getQuestionsApi, postAnswer } from "@src/api/API";
import AIAvatar from "../InterviewScreen/AIAvatar";
import { useTTS } from "@src/app/features/preScreenTTS";
import { NO_FOLLOW_UP_QUESTION_CODE } from "@src/app/Constant";

interface QuestionScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const candidateId = "Can1112";
const jobId = "Job1112";
const preScreenQuestion = [
  {
    questionId: "1",
    question: "Question",
  },
];

const expiry = 30;

const QuestionScreen = ({ setPage }: QuestionScreenProps) => {
  useEffect(() => {
    nextQuestion();
  }, []);

  const [answer, setAnswer] = useState("");
  const [microphoneActive, setMicrophoneActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timerOver, setTimerOver] = useState(false);
  const sessionId = useSelector((state: IRootState) => state.session.id);
  const [seconds, setSeconds] = useState(expiry);
  const [isMute, setIsMute] = useState(false);
  const inputTextToSpeech = "";
  const { playAudio, stopAudio, isAvatarSpeaking } = useTTS({
    isMute,
    text: inputTextToSpeech,
  });
  const [isFollowUpQuestion, setIsFollowUpQuestion] = useState(false);
  const [isNextDisabled, setIsNextDisabled] = useState(true);
  const [followUpQuestions, setFollowUpQuestions] = useState<
    {
      question: string;
      questionId: string;
      isFollowUpQuestionAnswered: boolean;
    }[]
  >([]);
  const [followUpAnswers, setFollowUpAnswers] = useState<{
    [key: string]: string;
  }>({});

  const hasFollowUpQuestions = followUpQuestions.length > 0;

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const stopVoiceRecognitionMain = () => {
    setAnswer(answer + transcript);
    stopListening();
  };

  const stopVoiceRecognitionFollowUp = () => {
    const questionIndex = followUpQuestions.length - 1;
    const questionId = followUpQuestions[questionIndex].questionId;
    setFollowUpAnswers((followUpAnswerState) => {
      followUpAnswerState[
        questionId
      ] = `${followUpAnswerState[questionId]}${transcript}`;
      return followUpAnswerState;
    });
    stopListening();
  };

  const stopVoiceRecognition = () => {
    hasFollowUpQuestions
      ? stopVoiceRecognitionFollowUp()
      : stopVoiceRecognitionMain();
  };

  const onRecordClick = () => {
    isListening ? stopVoiceRecognition() : startListening();
    setMicrophoneActive(!microphoneActive);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const nextQuestion = async () => {
    const response = await getQuestionsApi(candidateId, jobId);
    let nextQuestion = null;
    let nextQuestionId = null;
    if (response.data.result.questions.length === 0) {
      setPage(STEP.END_PAGE);
    } else {
      const shuffledQuestions = shuffleArray(response.data.result.questions);
      const randomIndex = Math.floor(Math.random() * shuffledQuestions.length);
      nextQuestion = shuffledQuestions[randomIndex].question;
      nextQuestionId = shuffledQuestions[randomIndex].questionId;

      preScreenQuestion.splice(currentQuestion + 1, 0, {
        questionId: nextQuestionId,
        question: nextQuestion,
      });

      setCurrentQuestion((currentQuestion) => currentQuestion + 1);
      setMicrophoneActive(false);
      playAudio(preScreenQuestion[currentQuestion + 1].question);
    }
  };

  const onExpire = useCallback(async () => {
    setTimerOver(true);
    setMicrophoneActive(false);
    stopVoiceRecognition();
    callSaveAnswerApi();
  }, [answer, transcript]);

  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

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
        const newSeconds = prevSeconds - 1;
        if (newSeconds === 0) {
          onExpireRef.current();
        }
        return newSeconds;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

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

  const onClickNextQuestion = () => {
    nextQuestion();
    onRestart();
    setTimerOver(false);
    setAnswer("");
    setFollowUpQuestions([]);
    setFollowUpAnswers({});
    if (isListening) {
      stopVoiceRecognition();
    }
  };

  // For follow-up question answers pass questionId and question.
  // For main question answer empty function is needed
  const sendMessage = async (questionId?: string, question?: string) => {
    stopVoiceRecognition();
    setTimerOver(true);
    setMicrophoneActive(false);
    callSaveAnswerApi(questionId, question);
  };

  //   CHECK - callSaveAnswerApi()
  //       REQUEST JSON - {
  //     "candidateId":"Can1112",
  //     "parentQuestionId":"ques2220",
  // prev follow question
  //     "questionId":"ques2220",
  //     "question" :"Experience in React",
  //     "answer":"I have 1 year of Experience",
  //     "jobId":"Job1112"
  // }

  // RESPONSE INCASE FOLLOW-UP QUESTION IS ASKED - {
  //     "result": {
  //         "questionId": "question_95b44ca5-8717-46a7-ad89-c09506d6e0d2",
  //         "question": "This is the Follow-up Question"
  //     },
  //     "statusCode": 200 (has follow up question)
  // }

  // RESPONSE INCASE NO FOLLOW-UP QUESTION- {
  //     "result": {
  //         "questionId": "question_c48ec033-c8ee-4c20-843f-2ee9980c2620",
  //         "question": ""
  //     },
  //     "statusCode": 204 (answered saved but no followup)
  // }

  // follow up question
  const callSaveAnswerApi = async (questionId?: string, question?: string) => {
    const currentpreScreenQuestion = preScreenQuestion[currentQuestion];
    let postAns = answer + transcript;
    let qId = currentpreScreenQuestion.questionId;
    let ques = currentpreScreenQuestion.question;

    if (isFollowUpQuestion && questionId && question) {
      postAns = followUpAnswers[questionId];
      qId = questionId;
      ques = question;
    }

    const answerPostRequest: AnswerPostRequest = {
      candidateId: candidateId,
      parentQuestionId: currentpreScreenQuestion.questionId,
      questionId: qId,
      question: ques,
      answer: postAns,
      jobId: jobId,
    };

    try {
      const response = await postAnswer(answerPostRequest);
      if (
        response.data.statusCode == NO_FOLLOW_UP_QUESTION_CODE ||
        response.data.result.question == "" ||
        response.data.result.question == null
      ) {
        setIsNextDisabled(false);
        setFollowUpQuestions((prevQuestions) => {
          const len = prevQuestions.length;
          if (len > 0) {
            const lastQuestion = prevQuestions[len - 1];
            const remainingQuestions = prevQuestions.slice(0, len - 1);
            lastQuestion.isFollowUpQuestionAnswered = true;
            return [...remainingQuestions, lastQuestion];
          }
          return prevQuestions;
        });
      } else if (response.data.result.question) {
        setFollowUpQuestions((prevQuestions) => {
          const len = prevQuestions.length;
          if (len > 0) {
            const lastQuestion = prevQuestions[len - 1];
            const remainingQuestions = prevQuestions.slice(0, len - 1);
            lastQuestion.isFollowUpQuestionAnswered = true;
            return [
              ...remainingQuestions,
              lastQuestion,
              {
                question: response.data.result.question,
                questionId: response.data.result.questionId,
                isFollowUpQuestionAnswered: false,
              },
            ];
          }

          return [
            {
              question: response.data.result.question,
              questionId: response.data.result.questionId,
              isFollowUpQuestionAnswered: false,
            },
          ];
        });

        setFollowUpAnswers((followUpAnswers) => ({
          ...followUpAnswers,
          [response.data.result.questionId]: "",
        }));
        playAudio(response.data.result.question);
        setIsFollowUpQuestion(true);
        onRestart();
      }
      console.log("Answer sent successfully");
    } catch (error) {
      console.error("Failed to send answer", error);
    }
  };

  const handleFollowUpAnswerChange = (questionId: string, value: string) => {
    setFollowUpAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: value,
    }));
  };

  const onClickMute = () => {
    setIsMute(true);
    if (isAvatarSpeaking) {
      stopAudio();
    }
    const event = {
      name: "Mute ",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: "Button with title onClickMute was clicked.",
    };
    logEvents(event, sessionId);
  };

  return (
    <div className="mx-8 mt-4">
      <div className="flex items-center justify-between mb-4">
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
              details: "Button with title onClickUnMute was clicked.",
            };
            logEvents(event, sessionId);
          }}
        />
        <Timer seconds={SECONDS} minutes={MINUTES} />
      </div>
      <div className="overflow-hidden rounded-lg bg-white-50 shadow">
        <div className="px-4 py-5">
          <div>{preScreenQuestion[currentQuestion].question}</div>
          <div className="flex items-center">
            <button
              disabled={hasFollowUpQuestions}
              style={{ color: "GrayText" }}
              className="text-black-500 cursor-pointer"
              onClick={() => {
                onRecordClick();
                const event = {
                  name: "MicrophoneIcon ",
                  type: "BUTTON_CLICK",
                  timestamp: new Date().toISOString(),
                  details: "Button with title MicrophoneIcon was clicked.",
                };
                logEvents(event, sessionId);
              }}
            >
              <MicrophoneIcon
                className={clsx(
                  "-ml-0.5 h-10 w-10 rounded-full p-1 me-2",
                  microphoneActive && !hasFollowUpQuestions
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
              value={
                transcript && !hasFollowUpQuestions
                  ? answer + transcript
                  : answer
              }
              onChange={(e) => setAnswer(e.target.value)}
              disabled={timerOver || microphoneActive}
            />
            <div>
              <Button
                StartIcon={PaperAirplaneIcon}
                className="rounded-full ms-2 pe-0"
                onClick={() => sendMessage()}
                disabled={timerOver}
              />
            </div>
          </div>
        </div>
      </div>
      {isFollowUpQuestion &&
        followUpQuestions.map(
          ({ question, questionId, isFollowUpQuestionAnswered }) => (
            <div
              key={questionId}
              className="overflow-hidden rounded-lg bg-white-50 shadow mt-4"
            >
              <div className="px-4 py-5">
                <div>{question}</div>
                <div className="flex items-center">
                  <button
                    disabled={isFollowUpQuestionAnswered}
                    style={{ color: "GrayText" }}
                    className="text-black-500 cursor-pointer"
                    onClick={() => {
                      onRecordClick();
                      const event = {
                        name: "MicrophoneIcon ",
                        type: "BUTTON_CLICK",
                        timestamp: new Date().toISOString(),
                        details:
                          "Button with title MicrophoneIcon was clicked.",
                      };
                      logEvents(event, sessionId);
                    }}
                  >
                    {/* CHECK - AI should speak the new follow- up question and mic button should work on new follow - up question */}
                    <MicrophoneIcon
                      className={clsx(
                        "-ml-0.5 h-10 w-10 rounded-full p-1 me-2",
                        microphoneActive && !isFollowUpQuestionAnswered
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
                    value={
                      transcript && !isFollowUpQuestionAnswered
                        ? followUpAnswers[questionId] + transcript
                        : followUpAnswers[questionId]
                    }
                    onChange={(e) =>
                      handleFollowUpAnswerChange(questionId, e.target.value)
                    }
                    disabled={isFollowUpQuestionAnswered}
                    // CHECK - disable the text area on each follow-up question after send button is clicked
                  />
                  <div>
                    <Button
                      StartIcon={PaperAirplaneIcon}
                      className="rounded-full ms-2 pe-0"
                      onClick={() => sendMessage(questionId, question)}
                      disabled={isFollowUpQuestionAnswered}
                      // CHECK - disable the button on each follow-up question after send button is clicked
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        )}
      <div className="flex w-full justify-end mt-4">
        <Button
          title="Next"
          onClick={onClickNextQuestion}
          disabled={isNextDisabled}
        />
      </div>
    </div>
  );
};

export default QuestionScreen;
