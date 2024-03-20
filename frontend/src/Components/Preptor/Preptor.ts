import { useEffect, useState } from "react";
import OpenAI from "openai";
import { useDispatch, useSelector } from "react-redux";
import sessionSlice, { addMessage, setMode, updateCode, updateCodingTime, updateDebuggingTime, updateProblemSolvingTime } from "@src/app/features/sessionSlice";
import { Question, updateOtherSolutions, updateQuestion, updateYourSolution } from "@src/app/features/questionSlice";
import Feedback from "../FeedbackScreen/Feedback";
import { updateFeedback } from "@src/app/features/feedbackSlice";
import { IRootState } from "@src/app/store";

const usePreptor = () => {
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [assistantId, setAssistantId] = useState<string>("");
  const [thread, setThread] = useState<any>(null);
  const [openai, setOpenai] = useState<any>(null);
  const dispatch = useDispatch();
  const session = useSelector(
    (state: IRootState) => state.session
  );
  const feedback = useSelector(
    (state: IRootState) => state.feedback
  );
  const question = useSelector(
    (state: IRootState) => state.question
  );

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

  const startInterview = () => {
    getPreptorMessage("Start the interview and provide the skeleton code in programming language" + session.language );
  }

  const changeLanguage = () => {
    getPreptorMessage("Change the programming language to" + session.language );
  }

  const sendMessage = (message: string) => {
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    dispatch(
      addMessage({
        value: message,
        type: "text",
        role: "AI",
        time: timeNow,
      })
    );
  };

  const processMode = (mode: string) => {
    console.log(mode);
    dispatch(setMode(mode));
    if(mode == "coding") {
      dispatch(updateProblemSolvingTime(session.time))
    }
    else if (mode == "debugging") {
      dispatch(updateCodingTime(session.time-session.problemSolvingTime))
    }
    else if (mode == "evaluating") {
      dispatch(updateDebuggingTime(session.time-session.codingTime))
    }
  }

  const parsePreptorMessageJSON = (message: string) => {
    try {
    const JSONOutput = JSON.parse(message);
    const mode = JSONOutput.mode;
    const outputMessage = JSONOutput.output;
    processMode(mode)
    console.log(outputMessage);
   
    if (mode !== "questioning" && mode !== "evaluating" && mode !== "solution") {
      console.log("in solving, coding or debugging");
      sendMessage(outputMessage.value);
    } else if (mode === "questioning") {
      console.log("in questioning");
      let question: Question = {
        questionDescription: outputMessage.questionDescription,
        difficultyLevel: outputMessage.difficultyLevel,
        skeletonCode: outputMessage.skeletonCode,
        avgTimeToSolve: outputMessage.avgTimeToSolve,
        idealTimeComplexity: outputMessage.idealTimeComplexity,
        idealSpaceComplexity: outputMessage.idealSpaceComplexity,
        companyTags: outputMessage.companyTags,
        yourSolution: undefined,
        otherSolutions: undefined,
      };
      dispatch(updateQuestion(question));
      sendMessage(outputMessage.questionDescription);
      dispatch(updateCode(outputMessage.skeletonCode));
    } else if (mode === "evaluating") {
      console.log("in evaluating");
      dispatch(updateFeedback(outputMessage));
      sendMessage(outputMessage.performance.summary +"\n Positives: \n"+outputMessage.performance.positives+"\n Negatives: \n"+outputMessage.performance.negatives+"\n Suggestions: \n" + outputMessage.performance.suggestions);
      getPreptorMessage("Let's move on to solutions");
      console.log(feedback.feedback);
    } else if (mode === "solution") {
      dispatch(updateYourSolution(outputMessage.yourSolution));
      dispatch(updateOtherSolutions(outputMessage.otherSolutions));
      sendMessage("Feel free to ask me more about the feedback. If there are no further questions, please click Exit Interview to see detailed feedback");
      console.log(question.question.yourSolution);
      console.log(question.question.otherSolutions);
    }
  } catch(e) {
    console.log("in catch");
    sendMessage(message);
  }
  };

  const getPreptorMessage = async (message: string) => {
    console.log(message)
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
    const preptorMessage = messageList.data
      .filter(
        (message: any) =>
          message.run_id === run.id && message.role === "assistant"
      )
      .pop().content[0]["text"].value;
    console.log(preptorMessage);

    // Print the last message coming from the assistant

    if (preptorMessage) {
      parsePreptorMessageJSON(preptorMessage);
    }
  };

  return { isWaiting, getPreptorMessage };
};

export default usePreptor;
