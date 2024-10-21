import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import { IRootState } from "@src/store/store";
import useSpeechToText from "@src/Shared/Hooks/SpeechToText/speech";
import AIAvatar from "@src/Shared/Components/AIAvatar/AIAvatar";
import Timer from "@src/Components/Candidate/common/Timer/Timer";
import { getQuestionsApi, AnswerPostRequest, postAnswer } from "../Api/Api";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { NO_FOLLOW_UP_QUESTION_CODE, STEP } from "../Const";
import Button from "@src/Shared/Button/Button";
import { useTTS } from "@src/Shared/Hooks/TextToSpeech/preScreenTTS";
import QuestionAnswerCard from "@src/Shared/QuestionAnswerCard/QuestionAnswerCard";
import { AiAvatarNames } from "@src/Shared/const";
import { endInterviewApi } from "../../common/API";
import VideoScreenSharing from "@src/Shared/Components/VideoScreenSharing/VideoScreenSharing";
import Spinner from "@src/Shared/Spinner/Spinner";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";
interface QuestionScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const preScreenQuestion = [{ question: "", questionId: "" }];

const expiry = 120;
const LOOPER_NAME = AiAvatarNames.OLIVE;

const QuestionScreen = ({ setPage }: QuestionScreenProps) => {
  useEffect(() => {
    nextQuestion();
  }, []);

  const { getJobId, getCandidateId, getInterviewCode } = useNavigation();

  const interviewCode =
    useSelector((state: IRootState) => state.session.currentInterviewCode) ||
    getInterviewCode();

  const candidateId =
    getCandidateId() ||
    useSelector((state: IRootState) => state.user.candidateId);

  const jobId =
    getJobId() || useSelector((state: IRootState) => state.user.jobId);

  const [answer, setAnswerChange] = useState("");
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
    aiAvatarName: LOOPER_NAME,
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

  const [currentFollowUpQuestion, setCurrentFollowUpQuestion] =
    useState(String);
  const [currentFollowUpQuestionId, setCurrentFollowUpQuestionId] =
    useState(String);
  const [loading, setLoading] = useState(false);

  const hasFollowUpQuestions = followUpQuestions.length > 0;

  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const stopVoiceRecognitionMain = () => {
    setAnswerChange(answer + transcript);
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
    setIsNextDisabled(true);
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

  const onExpire = () => {
    setTimerOver(true);
    setMicrophoneActive(false);
    if (isFollowUpQuestion) {
      sendMessage(currentFollowUpQuestionId, currentFollowUpQuestion);
    } else {
      sendMessage();
    }
  };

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

  const HOURS = Math.floor(seconds / 3600);
  const remMinutes = seconds - HOURS * 3600;
  const MINUTES = Math.floor(remMinutes / 60);
  const SECONDS = seconds - MINUTES * 60 - HOURS * 3600;

  const onClickNextQuestion = () => {
    nextQuestion();
    onRestart();
    setTimerOver(false);
    setAnswerChange("");
    setFollowUpQuestions([]);
    setFollowUpAnswers({});
    if (isListening) {
      stopVoiceRecognition();
    }
  };

  const onExitInterview = async () => {
    try {
      if (candidateId && interviewCode) {
        setLoading(true);
        await endInterviewApi(candidateId, interviewCode);
        setLoading(false);
        setPage(STEP.END_PAGE);
      }
    } catch (error) {
      setLoading(false);
      console.error("Error while ending the interview");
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

  // follow up question and save answer
  const callSaveAnswerApi = async (questionId?: string, question?: string) => {
    const currentpreScreenQuestion = preScreenQuestion[currentQuestion];
    let postAns = answer + transcript;
    let qId = currentpreScreenQuestion.questionId;
    let ques = currentpreScreenQuestion.question;

    if (isFollowUpQuestion && questionId && question) {
      postAns = followUpAnswers[questionId] + transcript;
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
        setCurrentFollowUpQuestion("");
        setCurrentFollowUpQuestionId(response.data.result.questionId);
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
        setCurrentFollowUpQuestion(response.data.result.question);
        setCurrentFollowUpQuestionId(response.data.result.questionId);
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

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <div className="mx-8 mt-4">
      <div className="flex items-center justify-between mb-4">
        <AIAvatar
          aiAvatarName={LOOPER_NAME}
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
          hasToggleVideoScreenSharing={true}
        />
        <Timer seconds={TimeText(SECONDS)} minutes={TimeText(MINUTES)} />
        <div className="justify-end mt-4">
          <Button title="EXIT INTERVIEW" onClick={onExitInterview} />
        </div>
      </div>
      <div className="py-2">
        <QuestionAnswerCard
          question={preScreenQuestion[currentQuestion].question}
          isMicrophoneActive={microphoneActive}
          onMicClick={onRecordClick}
          initialAnswer={
            transcript && !hasFollowUpQuestions ? answer + transcript : answer
          }
          setAnswer={(value) => {
            setAnswerChange(value);
          }}
          onSendButtonClick={() => sendMessage()}
          disable={timerOver}
          disableMicrophone={hasFollowUpQuestions}
          sessionId={sessionId}
          logEventDetails="Button with title MicrophoneIcon was clicked."
          isExpanded={!hasFollowUpQuestions}
        />
      </div>

      {isFollowUpQuestion &&
        followUpQuestions.map(
          ({ question, questionId, isFollowUpQuestionAnswered }) => (
            <div className="mb-2">
              <QuestionAnswerCard
                key={questionId}
                question={question}
                disableMicrophone={isFollowUpQuestionAnswered}
                isMicrophoneActive={microphoneActive}
                onMicClick={onRecordClick}
                sessionId={sessionId}
                logEventDetails="Button with title MicrophoneIcon was clicked."
                initialAnswer={
                  transcript && !isFollowUpQuestionAnswered
                    ? followUpAnswers[questionId] + transcript
                    : followUpAnswers[questionId]
                }
                setAnswer={(value) =>
                  handleFollowUpAnswerChange(questionId, value)
                }
                onSendButtonClick={() => sendMessage(questionId, question)}
                disable={isFollowUpQuestionAnswered}
                isExpanded={!isFollowUpQuestionAnswered}
              />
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
      <div className="flex justify-end pt-2">
        <div className="w-[25%]">
          <VideoScreenSharing />
        </div>
      </div>
    </div>
  );
};

export default QuestionScreen;
