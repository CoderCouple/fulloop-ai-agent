import { useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  addMessage,
  setMode,
  updateCode,
  updateCodingTime,
  updateDebuggingTime,
  updateProblemSolvingTime,
} from "@src/app/features/sessionSlice";
import { Question, updateQuestion } from "@src/app/features/questionSlice";
import { Feedback, updateFeedback } from "@src/app/features/feedbackSlice";
import { IRootState } from "@src/app/store";
import {
  Solution,
  updateOtherSolutions,
  updateYourSolution,
} from "@src/app/features/solutionSlice";
import { InterviewTypes } from "@src/Shared/const";
import { preptor_prompt, proctor_prompt } from "./Assistant";
import { getUTCNow } from "@src/Shared/Utils";
//import useFirebase from "@src/firebase/hooks/UseFirebase";

const usePreptor = () => {
  const [isWaiting, setIsWaiting] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [latestSummary, setLatestSummary] = useState(
    "Please read the problem and explain your approach. Let me know if you have any questions."
  );
  const dispatch = useDispatch();
  const session = useSelector((state: IRootState) => state.session);
  //const firebase = useFirebase();
  const OPEN_API_KEY = import.meta.env.VITE_OPENAI_KEY;

  // Axios configuration with API key
  const axiosInstance = axios.create({
    baseURL: "https://api.openai.com/v1",
    headers: {
      Authorization: `Bearer ${OPEN_API_KEY}`, // Ensure the API key is stored in your environment variables
      "Content-Type": "application/json",
      Accept: "application/json", // Ensures that the server knows to send back JSON
    },
  });

  const startInterview = async (interviewType: string | null) => {
    setIsWaiting(true);
    //console.log(`startInterview : ${session.interviewType} : ${interviewType}`)
    //console.log(`session.language.nam : ${session.language.name}`)
    const message =
      interviewType === InterviewTypes.SCREENING_INTERVIEW
        ? `${proctor_prompt} Now, Start the interview and provide the skeleton code in programming language ${session.language.name}`
        : preptor_prompt +
          " Now, Start the interview and provide the skeleton code in programming language " +
          session.language.name;
    //"Start the interview and ask the two sum problem. Also provide the skeleton in programming language " +
    //console.log(message);
    await getPreptorMessage(message, "system");
    sendMessage(message, "system");
    setIsWaiting(false);
  };

  const exitInterview = async () => {
    setIsWaiting(true);
    const message =
      "The user is exiting the interview so if you have not provided feeedback yet, please provide feedback. Otherwise, do nothing.";
    await getPreptorMessage(message, "system");
    setIsWaiting(false);
  };

  // Function to send message and receive completion
  const getPreptorMessage = async (message: string, role: string = "user") => {
    const messages = session.conversations.map((message) => {
      return {
        role: message.role as "system" | "user" | "assistant", // Adjust this based on actual expected roles
        content: message.value.toString(), // Convert 'value' to string
      };
    });

    messages.push({
      role: role as "system" | "user" | "assistant",
      content: message,
    });

    setIsWaiting(true);
    try {
      const response = await axiosInstance.post("/chat/completions", {
        model: "gpt-4-turbo-preview",
        messages: messages,
        response_format: { type: "json_object" },
      });

      const lastMessage = response.data.choices[0].message.content;
      //console.log(lastMessage);
      parsePreptorMessageJSON(lastMessage);
    } catch (error) {
      console.error("Error fetching chat completion:", error);
      sendMessage("Error processing your request.");
    }
    setIsWaiting(false);
    //firebase.saveState();
  };

  // Function to add messages to Redux store
  const sendMessage = (message: string, role = "assistant") => {
    if (message.length > 0) {
      const timeNow = getUTCNow();
      dispatch(
        addMessage({
          value: message,
          type: "text",
          role: role,
          time: timeNow,
        })
      );
    }
  };

  // Function to process modes and dispatch to Redux
  const processMode = (mode: string) => {
    //console.log(mode);
    dispatch(setMode(mode));
    if (mode === "coding") {
      dispatch(updateProblemSolvingTime(session.time));
    } else if (mode === "debugging") {
      dispatch(updateCodingTime(session.time - session.problemSolvingTime));
    } else if (mode === "evaluating") {
      dispatch(updateDebuggingTime(session.time - session.codingTime));
    }
  };

  const getQuestionFromJson = (output: string, json: any) => {
    let question: Question = {
      questionDescription: output,
      difficultyLevel: json.difficultyLevel,
      questionType: json.questionType,
      skeletonCode: json.skeletonCode,
      avgTimeToSolve: json.avgTimeToSolve,
      idealTimeComplexity: json.idealTimeComplexity,
      idealSpaceComplexity: json.idealSpaceComplexity,
      companyTags: json.companyTags,
    };
    return question;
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
    for (var i = 0; i < json.length; i++) {
      solutions.push(getSolutionFromJson(json[i]));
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
        hints_needed: json.performance.hints_needed,
        bugs_found: json.performancebugs_found,
        code_quality: json.performance.code_quality,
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
      const details = JSONOutput.details;
      const summary = JSONOutput.output_short;
      sendMessage(outputMessage);
      processMode(mode);
      setLatestSummary(summary);

      if (
        mode !== "questioning" &&
        mode !== "evaluating" &&
        mode !== "solution"
      ) {
        //console.log("in solving, coding or debugging");
        if (details && details.length > 0) {
          sendMessage(JSON.stringify(details));
        }
      } else if (mode === "questioning") {
        //console.log("in questioning");
        //console.log(details);
        let question = getQuestionFromJson(outputMessage, details);
        dispatch(updateQuestion(question));
        dispatch(updateCode(details.skeletonCode));
      } else if (mode === "evaluating") {
        //console.log("in evaluating");
        let feedback = getFeedbackFromJson(details);
        dispatch(updateFeedback(feedback));
        getPreptorMessage(
          "Let's move on to final solutions and answer in solution mode",
          "system"
        );
        //console.log(feedback);
      } else if (mode === "solution") {
        let yourSolution = getSolutionFromJson(details.yourSolution);
        dispatch(updateYourSolution(yourSolution));

        let otherSolutions = getSolutionsFromJson(details.otherSolutions);
        dispatch(updateOtherSolutions(otherSolutions));

        sendMessage(
          "Feel free to ask me more about the feedback. If there are no further questions, please click Exit Interview to see detailed feedback"
        );
        setInterviewCompleted(true);
      }
    } catch (e) {
      //console.log("in catch");
      //sendMessage(message);
    }
  };

  return {
    isWaiting,
    latestSummary,
    getPreptorMessage,
    startInterview,
    exitInterview,
    interviewCompleted,
  };
};

export default usePreptor;
