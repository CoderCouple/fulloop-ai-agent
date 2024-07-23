import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import QuestionView from "./QuestionView";
import FollowUpQuestionView from "./FollowUpQuestionView";
import Spinner from "@src/Shared/Spinner/Spinner";
import {
  getInterviewDetailsApi,
  saveAnswerGetFollowUpQuestionApi,
  saveAnswerRequest,
  askQuestionApi,
  askQuestionRequest,
} from "../Api/Api";
import { STEP, SUCCESS_CODE } from "../Const";
import {
  setCurrentParentQuestionId,
  setInterviewDetails,
  updateInterviewAnswer,
  addFollowupQuestions,
  setCurrentAskedFollowup,
  Question,
} from "../Redux/preScreenInterviewDetailSlice";
import QuestionAnswerCard from "@src/Shared/QuestionAnswerCard/QuestionAnswerCard";
import Button from "@src/Shared/Button/Button";
import {
  endInterviewApi,
  EndInterviewRequest,
  EndInterviewResponse,
} from "../../api/API";
import useSpeechToText from "@src/Shared/Hooks/SpeechToText/speech";

interface InterviewerMainScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const InterviewerMainScreen = ({ setPage }: InterviewerMainScreenProps) => {
  const dispatch = useDispatch();
  const interviewCode = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail.interviewCode
  );
  const currentClientId = useSelector(
    (state: B2BRootState) => state.client.client_id
  );

  const [answer, setAnswer] = useState<string>("");
  const handleAnswerChange = (newAnswer: string) => {
    if (isListening) {
      stopVoiceRecognition();
      setMicrophoneActive(false);
    }
    setAnswer(newAnswer);
  };

  const [loading, setLoading] = useState(false);
  const [showCurrentFollowUpQuestions, setShowCurrentFollowUpQuestions] =
    useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isNextDisabled, setIsNextDisabled] = useState(false);
  const {
    isListening,
    startListening,
    stopListening,
    trancript: transcript,
  } = useSpeechToText();

  const [microphoneActive, setMicrophoneActive] = useState(false);

  const stopVoiceRecognition = () => {
    setAnswer(answer + transcript);
    stopListening();
  };

  const onMicrophoneClick = () => {
    isListening ? stopVoiceRecognition() : startListening();
    setMicrophoneActive(!microphoneActive);
  };

  useEffect(() => {
    const fetchInterviewDetails = async () => {
      setLoading(true);
      try {
        const response = await getInterviewDetailsApi(interviewCode);
        setLoading(false);
        if (response && response.data) {
          dispatch(setInterviewDetails(response.data));
        }
      } catch (error) {
        setLoading(false);
        console.error("Error fetching interview details:", error);
      }
    };

    fetchInterviewDetails();
  }, [interviewCode, dispatch]);

  const currentInterviewDetails = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail
  );

  const handleQuestionClick = (questionId: string) => {
    if (isListening) {
      stopVoiceRecognition();
      setMicrophoneActive(false);
    }
    setIsExpanded(false);
    setIsNextDisabled(false);
    setShowCurrentFollowUpQuestions(false);
    if (
      currentInterviewDetails.interview[questionId]?.parentQuestion
        .questionId === questionId
    ) {
      dispatch(setCurrentParentQuestionId(questionId));
      console.log("parent ID updated");
    }
  };

  const onNextButtonClick = () => {
    if (isListening) {
      stopVoiceRecognition();
      setMicrophoneActive(false);
    }
    setShowCurrentFollowUpQuestions(false);
    const questions = Object.values(currentInterviewDetails.interview);
    const currentIndex = questions.findIndex(
      (interview) =>
        interview.parentQuestion.questionId ===
        currentInterviewDetails.currentParentQuestionId
    );

    if (currentIndex !== -1 && currentIndex < questions.length - 1) {
      const nextQuestion = questions[currentIndex + 1];
      dispatch(
        setCurrentParentQuestionId(nextQuestion.parentQuestion.questionId)
      );
    } else {
      setIsNextDisabled(true);
    }
  };

  const currentParentQuestionId = useSelector(
    (state: B2BRootState) =>
      state.preScreenInterviewDetail.currentParentQuestionId
  );

  console.log("currentPArentQuestionID = " + currentParentQuestionId);

  const currentQuestion = Object.values(currentInterviewDetails.interview)
    .map((interview) => interview.parentQuestion)
    .find(
      (question) =>
        question.questionId === currentInterviewDetails.currentParentQuestionId
    );

  const askedFollowUpQuestions =
    currentQuestion &&
    currentInterviewDetails.interview[currentQuestion.questionId]
      .followupQuestions;

  const askQuestion = async (
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId?: string
  ) => {
    const askQuestionRequest: askQuestionRequest = {
      interviewCode: interviewCode,
      questionId: questionId,
      question: question,
      parentQuestionId: parentQuestionId,
    };
    if (isListening) {
      stopVoiceRecognition();
      setMicrophoneActive(false);
    }
    try {
      const response = await askQuestionApi(askQuestionRequest);
      if (response && response.data.statusCode == SUCCESS_CODE) {
        if (parentQuestionId) {
          dispatch(
            setCurrentAskedFollowup({
              parentQuestionId,
              followupQuestionIdAsked: questionId,
            })
          );
        }
        setShowCurrentFollowUpQuestions(false);
        if (!currentQuestion?.isAnswered) {
          setIsExpanded(true);
        }
        setIsNextDisabled(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveAnswer = async (
    answer: string,
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId?: string
  ) => {
    const saveAnswerRequest: saveAnswerRequest = {
      answer: answer,
      interviewCode: interviewCode,
      questionId: questionId,
      question: question,
      parentQuestionId: parentQuestionId,
    };

    stopVoiceRecognition();
    setMicrophoneActive(false);
    try {
      const response = await saveAnswerGetFollowUpQuestionApi(
        saveAnswerRequest
      );
      if (response && response.data.statusCode == SUCCESS_CODE) {
        dispatch(updateInterviewAnswer({ questionId, answer }));

        const followUpQuestions = response.data.result.followUpQuestions.reduce(
          (fAcc: Record<string, Question>, q: any) => {
            fAcc[q.questionId] = {
              questionId: q.questionId,
              question: q.question,
              questionSource: q.questionSource,
              answer: "",
              isAnswered: false,
            };
            return fAcc;
          },
          {}
        );

        if (parentQuestionId) {
          dispatch(
            addFollowupQuestions({
              parentQuestionId: parentQuestionId,
              followupQuestions: followUpQuestions,
            })
          );
        }
        setIsExpanded(false);
        setShowCurrentFollowUpQuestions(true);
        setIsNextDisabled(false);
      }
    } catch (error) {
      console.log(error);
    }
    setAnswer("");
  };

  const endInterviewRequest: EndInterviewRequest = {
    clientId: currentClientId,
  };

  const onExitInterview = async () => {
    if (isListening) {
      stopVoiceRecognition();
      setMicrophoneActive(false);
    }
    try {
      setLoading(true);
      const response: EndInterviewResponse = await endInterviewApi(
        interviewCode,
        endInterviewRequest
      );
      if (response && response.data.statusCode === SUCCESS_CODE) {
        setPage(STEP.INTERVIEW_ENDED);
        setLoading(false);
      } else {
        console.error("Error while ending the interview", response.data.result);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error while ending the interview", error);
      setLoading(false);
    }
  };

  const showAnswer = (
    currentQuestion: Question,
    answer: string,
    transcript: string
  ) => {
    if (currentQuestion.answer) {
      return currentQuestion.answer;
    } else if (isListening) {
      return answer + transcript;
    } else if (transcript) {
      return transcript;
    } else {
      return answer;
    }
  };

  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div className="flex h-screen">
          <div className="flex-2 ml-4 mt-4 rounded-lg w-1/4 bg-white-50 overflow-y-auto">
            {Object.values(currentInterviewDetails.interview).map(
              (interview, index) => (
                <QuestionView
                  key={interview.parentQuestion.questionId}
                  question={interview.parentQuestion.question}
                  questionNumber={`Question ${index + 1}`}
                  questionSource={interview.parentQuestion.questionSource}
                  questionTags={interview.parentQuestion.questionTags}
                  questionId={interview.parentQuestion.questionId}
                  current={
                    interview.parentQuestion.questionId ===
                    currentInterviewDetails.currentParentQuestionId
                  }
                  isQuestionAnswered={interview.parentQuestion.isAnswered}
                  onClick={() =>
                    handleQuestionClick(interview.parentQuestion.questionId)
                  }
                />
              )
            )}
          </div>
          <div className="flex-1 m-4 overflow-y-auto">
            <div className="py-2 mb-2 flex">
              <div className="ml-auto">
                <Button
                  title="EXIT INTERVIEW"
                  className="ms-2"
                  onClick={onExitInterview}
                />
              </div>
            </div>
            {currentQuestion && (
              <>
                <div>
                  <QuestionAnswerCard
                    key={currentQuestion.questionId}
                    question={currentQuestion.question}
                    addAskQuestionButton={true}
                    disable={currentQuestion.isAnswered}
                    disableMicrophone={currentQuestion.isAnswered}
                    isMicrophoneActive={microphoneActive}
                    onMicClick={onMicrophoneClick}
                    isExpanded={isExpanded}
                    initialAnswer={showAnswer(
                      currentQuestion,
                      answer,
                      transcript
                    )}
                    setAnswer={handleAnswerChange}
                    onAskButtonClick={() =>
                      askQuestion(
                        interviewCode,
                        currentQuestion.questionId,
                        currentQuestion.question,
                        currentParentQuestionId !== currentQuestion.questionId
                          ? currentParentQuestionId
                          : undefined
                      )
                    }
                    onSendButtonClick={() =>
                      saveAnswer(
                        answer + transcript,
                        interviewCode,
                        currentQuestion.questionId,
                        currentQuestion.question,
                        currentParentQuestionId
                      )
                    }
                  />
                </div>
                <div className="mt-4">
                  {askedFollowUpQuestions &&
                    Object.values(askedFollowUpQuestions).map(
                      (followUpQuestion) => (
                        <div className="mt-4">
                          <QuestionAnswerCard
                            key={followUpQuestion.questionId}
                            question={followUpQuestion.question}
                            addAskQuestionButton={false}
                            disable={followUpQuestion.isAnswered}
                            disableMicrophone={followUpQuestion.isAnswered}
                            isMicrophoneActive={microphoneActive}
                            onMicClick={onMicrophoneClick}
                            initialAnswer={
                              followUpQuestion.answer
                                ? followUpQuestion.answer
                                : transcript
                                ? followUpQuestion.answer + transcript
                                : answer
                            }
                            setAnswer={handleAnswerChange}
                            isExpanded={!followUpQuestion.isAnswered}
                            onAskButtonClick={() =>
                              askQuestion(
                                interviewCode,
                                followUpQuestion.questionId,
                                followUpQuestion.question,
                                currentParentQuestionId !==
                                  followUpQuestion.questionId
                                  ? currentParentQuestionId
                                  : undefined
                              )
                            }
                            onSendButtonClick={() =>
                              saveAnswer(
                                answer + transcript,
                                interviewCode,
                                followUpQuestion.questionId,
                                followUpQuestion.question,
                                currentParentQuestionId
                              )
                            }
                          />
                        </div>
                      )
                    )}
                </div>
                <div>
                  {showCurrentFollowUpQuestions && (
                    <FollowUpQuestionView
                      interviewCode={interviewCode}
                      parentQuestionId={currentParentQuestionId}
                      handleAnswerChange={handleAnswerChange}
                      askQuestion={askQuestion}
                      saveAnswer={saveAnswer}
                    />
                  )}
                </div>
              </>
            )}
            {currentQuestion && (
              <div className="mt-4 flex">
                <div className="ml-auto mr-1">
                  <Button
                    title="Next"
                    className="ms-2"
                    disabled={isNextDisabled}
                    onClick={onNextButtonClick}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default InterviewerMainScreen;
