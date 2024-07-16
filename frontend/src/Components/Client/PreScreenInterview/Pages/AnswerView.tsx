import Button from "@src/Shared/Button/Button";
import { askQuestionApi, askQuestionRequest } from "../Api/Api";
import { useState } from "react";
import { SUCCESS_CODE } from "../Const";
import { B2BRootState } from "../../b2bStore";
import { useSelector } from "react-redux";

interface AnswerViewProps {
  question: string;
  questionId: string;
  questionNumber: string;
  parentQuestionId?: string;
}

const AnswerView = ({
  question,
  questionId,
  questionNumber,
  parentQuestionId,
}: AnswerViewProps) => {
  const interviewCode = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail.interviewCode
  );

  const [isQuestionAsked, setIsQuestionAsked] = useState(false);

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
    try {
      const response = await askQuestionApi(askQuestionRequest);
      if (response && response.data.statusCode == SUCCESS_CODE) {
        setIsQuestionAsked(true);
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div
      key={questionId}
      className="overflow-hidden rounded-lg bg-white-50 shadow mt-4"
    >
      <div className="px-4 py-5">
        <div className="flex items-center">
          <div>
            <div className="flex text-main-color-700 text-sm">
              <div className="bg-main-color-50 rounded-lg">
                <p className="m-1">{questionNumber}</p>
              </div>
            </div>
            <div className="m-1 mt-2 mr-8 text-justify">{question}</div>
          </div>
          <div className="ml-auto">
            <Button
              title="Ask"
              disabled={isQuestionAsked}
              onClick={() =>
                askQuestion(
                  interviewCode,
                  questionId,
                  question,
                  parentQuestionId
                )
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnswerView;
