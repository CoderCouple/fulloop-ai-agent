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
import { useDispatch } from "react-redux";
import {
  addFollowUpQuestion,
  setCurrentQuestion,
  setInterviewDetails,
  updateInterviewAnswer,
} from "../Redux/candidateInterviewDetailSlice";
import QuestionView from "@src/Components/Client/PreScreenInterview/Pages/QuestionView";
interface QuestionScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const expiry = 120;
const LOOPER_NAME = AiAvatarNames.OLIVE;
const { getJobId, getCandidateId, getInterviewCode } = useNavigation();
const QuestionScreen = ({ setPage }: QuestionScreenProps) => {
  useEffect(() => {
    fetchQuestions();
  }, []);

  const dispatch = useDispatch();
  const { getJobId, getCandidateId, getInterviewCode } = useNavigation();
  const interviewCode =
    useSelector((state: IRootState) => state.session.currentInterviewCode) ||
    getInterviewCode();
  const candidateId =
    getCandidateId() ||
    useSelector((state: IRootState) => state.user.candidateId);

  const jobId =
    getJobId() || useSelector((state: IRootState) => state.user.jobId);

  const questions = useSelector(
    (state: IRootState) => state.candidateInterviewDetail.questions
  );

  const [answer, setAnswerChange] = useState("");
  const [microphoneActive, setMicrophoneActive] = useState(false);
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

  const fetchQuestions = async () => {
    setLoading(true);
    const response = await getQuestionsApi(candidateId, jobId);
    setLoading(false);
    dispatch(setInterviewDetails(response.data.result));
    if (response.data.result.questions.length > 0 && questions.length <= 0) {
      playAudio(response.data.result.questions[currentQuestion].question);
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

  const currentQuestion =
    useSelector(
      (state: IRootState) => state.candidateInterviewDetail.currentQuestion
    ) || 0;

  const hasFollowUpQuestions =
    questions[currentQuestion] &&
    (questions[currentQuestion].followUpQuestions ?? []).length > 0;

  const onClickNextQuestion = (index: number) => {
    const unansweredQuestions = questions.filter(
      (question) => question.question && question.isAnswered === false
    );
    console.log("unansweredQuestions.length", unansweredQuestions.length);
    if (index >= 0 && index < unansweredQuestions.length) {
      dispatch(setCurrentQuestion(index));
    } else if (questions.length > 0 && index === unansweredQuestions.length) {
      dispatch(setCurrentQuestion(0));
    }
  };

  useEffect(() => {
    setIsNextDisabled(true);
    setMicrophoneActive(false);

    stopAudio();

    if (isListening) {
      stopVoiceRecognition();
    }
    if (
      questions.length > 0 &&
      questions[currentQuestion].question &&
      !questions[currentQuestion].isAnswered
    ) {
      playAudio(questions[currentQuestion].question);
      onRestart();
      setTimerOver(false);
      setAnswerChange("");
      setFollowUpAnswers({});
    }
  }, [currentQuestion]);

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
    const currentpreScreenQuestion = questions[currentQuestion];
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
    dispatch(updateInterviewAnswer({ questionId: qId, answer: postAns }));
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
      } else if (response.data.result.question) {
        dispatch(
          addFollowUpQuestion({
            parentQuestionId: currentpreScreenQuestion.questionId,
            followUpQuestion: {
              questionId: response.data.result.questionId,
              question: response.data.result.question,
            },
          })
        );
        setCurrentFollowUpQuestion(response.data.result.question);
        setCurrentFollowUpQuestionId(response.data.result.questionId);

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
      <div className="flex items-center justify-between mb-4 sticky top-2">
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
      <div className="flex">
        <div className="w-1/3 pr-2 mr-4 rounded-lg bg-white-50">
          <div>
            {questions?.map((questionObj, index) => (
              <QuestionView
                key={questionObj.questionId}
                question={questionObj.question}
                questionSource={questionObj.questionSource}
                questionTags={questionObj.questionTags}
                questionNumber={"Q" + String(index + 1)}
                questionId={questionObj.questionId}
                current={index === currentQuestion}
                isQuestionAnswered={questionObj.isAnswered}
                onClick={() => {
                  onClickNextQuestion(index);
                }}
              />
            ))}
          </div>
        </div>
        <div className="flex-1">
          {questions[currentQuestion] && (
            <div className="sticky top-20 mb-4">
              <QuestionAnswerCard
                question={questions[currentQuestion].question}
                isMicrophoneActive={microphoneActive}
                onMicClick={onRecordClick}
                initialAnswer={
                  transcript && !hasFollowUpQuestions
                    ? answer + transcript
                    : questions[currentQuestion].answer
                }
                setAnswer={(value) => {
                  setAnswerChange(value);
                }}
                onSendButtonClick={() => sendMessage()}
                disable={timerOver || questions[currentQuestion].isAnswered}
                disableMicrophone={hasFollowUpQuestions}
                sessionId={sessionId}
                logEventDetails="Button with title MicrophoneIcon was clicked."
                isExpanded={!hasFollowUpQuestions}
              />
            </div>
          )}

          {isFollowUpQuestion &&
            questions[currentQuestion]?.followUpQuestions &&
            (questions[currentQuestion].followUpQuestions ?? []).map(
              ({ question, questionId, isAnswered, answer }) => (
                <div className="sticky top-48 mb-4">
                  <QuestionAnswerCard
                    key={questionId}
                    question={question}
                    disableMicrophone={isAnswered}
                    isMicrophoneActive={microphoneActive}
                    onMicClick={onRecordClick}
                    sessionId={sessionId}
                    logEventDetails="Button with title MicrophoneIcon was clicked."
                    initialAnswer={
                      transcript && !isAnswered ? answer + transcript : answer
                    }
                    setAnswer={(value) =>
                      handleFollowUpAnswerChange(questionId, value)
                    }
                    onSendButtonClick={() => sendMessage(questionId, question)}
                    disable={isAnswered}
                    isExpanded={!isAnswered}
                  />
                </div>
              )
            )}

          <div className="flex w-full justify-end mt-4 sticky bottom-2 top-2/4">
            <Button
              title="Next"
              onClick={() => onClickNextQuestion(currentQuestion + 1)}
              disabled={isNextDisabled}
            />
          </div>
        </div>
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
