import { useEffect, useState } from "react";
import OpenAI from "openai";
import { useDispatch, useSelector } from "react-redux";
import {
  addMessage,
  setMode,
  updateCode,
  updateCodingTime,
  updateDebuggingTime,
  updateProblemSolvingTime,
} from "@src/store/features/sessionSlice";
import {
  Question,
  //updateOtherSolutions,
  updateQuestion,
  //updateYourSolution,
} from "@src/store/features/questionSlice";
import { Feedback, updateFeedback } from "@src/store/features/feedbackSlice";
import { IRootState } from "@src/store/store";
import { Solution } from "@src/store/features/solutionSlice";

const usePreptor = () => {
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [assistantId, setAssistantId] = useState<string>("");
  const [thread, setThread] = useState<any>(null);
  const [openai, setOpenai] = useState<any>(null);
  const dispatch = useDispatch();
  const sessionState = useSelector((state: IRootState) => state.session);
  //@ts-ignore
  const feedbackState = useSelector((state: IRootState) => state.feedback);
  //@ts-ignore
  const questionState = useSelector((state: IRootState) => state.question);
  //@ts-ignore
  const userState = useSelector((state: IRootState) => state.user);
  //@ts-ignore
  const solutionState = useSelector((state: IRootState) => state.solution);

  useEffect(() => {
    //initChatBot();
  }, []);

  //@ts-ignore
  const initChatBot = async () => {
    const openai = new OpenAI({
      // This is just for testing, we have to remove it from here before deployment
      apiKey: import.meta.env.VITE_OPENAI_KEY,
      dangerouslyAllowBrowser: true,
    });

    // Create a thread
    const thread = await openai.beta.threads.create();

    setOpenai(openai);
    setAssistantId("asst_YM9H10swd0wuqKJTCyMDF9GG");
    setThread(thread);
  };

  const startInterview = async () => {
    setIsWaiting(true);
    await getPreptorMessage(
      "Start the interview and provide the skeleton code in programming language" +
        //"Start the interview and ask the two sum problem. Also provide the skeleton in programming language " +
        sessionState.language.name,
      "user"
    );
    setIsWaiting(false);
  };

  const exitInterview = async () => {
    setIsWaiting(true);
    await getPreptorMessage(
      "The user is exiting the interview prematurely, so let's give them feedback based on whatever they have done till now",
      "user"
    );
    setIsWaiting(false);
  };

  const changeLanguage = async () => {
    setIsWaiting(true);
    await getPreptorMessage(
      "Change the programming language of the whole interview to " +
        sessionState.language.name,
      "user"
    );
    setIsWaiting(false);
  };

  const sendMessage = (message: string) => {
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    dispatch(
      addMessage({
        value: message,
        type: "text",
        role: "assistant",
        time: timeNow,
      })
    );
  };

  const processMode = (mode: string) => {
    //console.log(mode);
    dispatch(setMode(mode));
    if (mode == "coding") {
      dispatch(updateProblemSolvingTime(sessionState.time));
    } else if (mode == "debugging") {
      dispatch(
        updateCodingTime(sessionState.time - sessionState.problemSolvingTime)
      );
    } else if (mode == "evaluating") {
      dispatch(
        updateDebuggingTime(sessionState.time - sessionState.codingTime)
      );
    }
  };

  const getQuestionFromJson = (json: any) => {
    let question: Question = {
      questionDescription: json.questionDescription,
      difficultyLevel: json.difficultyLevel,
      questionType: json.questionType,
      skeletonCode: json.skeletonCode,
      avgTimeToSolve: json.avgTimeToSolve,
      idealTimeComplexity: json.idealTimeComplexity,
      idealSpaceComplexity: json.idealSpaceComplexity,
      companyTags: json.companyTags,
    };
    return question;
    //return JSON.parse(json.toString());
  };

  const getSolutionFromJson = (json: any) => {
    let solution: Solution = {
      title: json.title,
      approach: json.approach,
      code: json.code,
      timeComplexity: json.timeComplexity,
      spaceComplexity: json.spaceComplexity,
      pros: json.pros,
      cons: json.cons,
      language: json.language,
    };
    return solution;
  };

  //@ts-ignore
  const getSolutionsFromJson = (json: any) => {
    let solutions: Solution[] = [];
    for (var i = 0; i < json.otherSolutions.length; i++) {
      solutions.push(getSolutionFromJson(json.otherSolutions[i]));
    }
    return solutions;
  };

  const getFeedbackFromJson = (json: any) => {
    //@ts-ignore
    let feedback: Feedback = {
      hiringStatus: json.hiringStatus,
      rating: {
        problem_understanding: json.rating.problem_understanding,
        problem_solving: json.rating.problem_solving,
        coding: json.rating.coding,
        optimization: json.rating.optimization,
        debugging: json.rating.debugging,
        time_management: json.rating.time_management,
      },
      performance: {
        summary: json.performance.summary,
        positive: json.performance.positives,
        negative: json.performance.negatives,
        suggestion: json.performance.suggestions,
        hints_needed: json.hints_needed,
        bugs_found: json.bugs_found,
        code_quality: json.code_quality,
      },
    };
    return feedback;
  };

  // questioning -> solving -> coding -> debugging -> evaluating -> solution
  const parsePreptorMessageJSON = (message: string) => {
    try {
      const JSONOutput = JSON.parse(message);
      const mode = JSONOutput.mode;
      const outputMessage = JSONOutput.output;
      processMode(mode);
      //console.log(outputMessage);

      if (
        mode !== "questioning" &&
        mode !== "evaluating" &&
        mode !== "solution"
      ) {
        //console.log("in solving, coding or debugging");
        sendMessage(outputMessage.value);
      } else if (mode === "questioning") {
        //console.log("in questioning");
        let question = getQuestionFromJson(outputMessage);
        dispatch(updateQuestion(question));
        sendMessage(outputMessage.questionDescription);
        dispatch(updateCode(outputMessage.skeletonCode));
      } else if (mode === "evaluating") {
        //console.log("in evaluating");
        let feedback = getFeedbackFromJson(outputMessage);
        dispatch(updateFeedback(feedback));
        sendMessage(
          outputMessage.performance.summary +
            "\n\nPositives: \n" +
            outputMessage.performance.positives +
            "\n\nNegatives: \n" +
            outputMessage.performance.negatives +
            "\n\nSuggestions: \n" +
            outputMessage.performance.suggestions
        );
        getPreptorMessage("Let's move on to solutions");
        //console.log(feedback);
      } else if (mode === "solution") {
        //let yourSolution = getSolutionFromJson(outputMessage.yourSolution);
        //dispatch(updateYourSolution(yourSolution));

        //let otherSolutions = getSolutionsFromJson(outputMessage.otherSolutions);
        //dispatch(updateOtherSolutions(otherSolutions));

        sendMessage(
          "Feel free to ask me more about the feedback. If there are no further questions, please click Exit Interview to see detailed feedback"
        );
        //console.log(question.question.yourSolution);
        //console.log(question.question.otherSolutions);
      }
    } catch (e) {
      //console.log("in catch");
      sendMessage(message);
    }
  };

  // Sends message to openAi
  const getPreptorMessage = async (message: string, role: string = "user") => {
    //console.log(message);
    // Send a message to the thread
    await openai.beta.threads.messages.create(thread.id, {
      role: role,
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
    //console.log(preptorMessage);

    // Print the last message coming from the assistant

    if (preptorMessage) {
      parsePreptorMessageJSON(preptorMessage);
    }
  };

  return {
    isWaiting,
    getPreptorMessage,
    startInterview,
    exitInterview,
    changeLanguage,
  };
};

export default usePreptor;
