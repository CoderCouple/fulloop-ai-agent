import { useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  addMessage,
  updateCode,
  updateOutput,
} from "@src/store/features/sessionSlice";
import { IRootState } from "@src/store/store";
import { getPreptorSolutionPrompt } from "./Assistant";
import { getUTCNow } from "@src/Shared/Utils";
import { Judge0Status } from "@src/Shared/const";
//import { QuestionBank } from "./QuestionBankTools";
//import useFirebase from "@src/firebase/hooks/UseFirebase";

const usePreptor = () => {
  const [isWaiting, setIsWaiting] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [latestSummary, setLatestSummary] = useState(
    "I am ready. Tell me the question"
  );
  //const [questionBank] = useState(new QuestionBank())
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

  const startInterview = async () => {
    setIsWaiting(true);
    //console.log(`startInterview : ${session.interviewType} : ${interviewType}`)
    //console.log(`session.language.nam : ${session.language.name}`)
    const message =`${getPreptorSolutionPrompt(session.language.name)} Now, wait for the interview question`
       
    //"Start the interview and ask the two sum problem. Also provide the skeleton in programming language " +
    //console.log(message);
    //await getPreptorMessage(message, "system");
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
        model: "gpt-4.1-2025-04-14",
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

   // questioning -> solving -> coding -> debugging -> evaluating -> solution
   const parsePreptorMessageJSON = (message: string) => {
    try {
      console.log(message);
      const JSONOutput = JSON.parse(message);
      let output = JSONOutput.output;
      let code = JSONOutput.code;
      let complexity = JSONOutput.time_complexity+ "\n" + JSONOutput.space_complexity;
      sendMessage(output);
        if(code != undefined) {
        dispatch(updateCode(code));
        dispatch(updateOutput({output: complexity, statusId: Judge0Status.ACCEPTED}));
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
