import React, { useEffect, useState } from "react";
import OpenAI from "openai";
import { useDispatch, useSelector } from "react-redux";
import { addMessage } from "@src/app/features/sessionSlice";
import { IRootState } from "@src/app/store";

const usePreptor = () => {
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [assistantId, setAssistantId] = useState<string>("");
  const [thread, setThread] = useState<any>(null);
  const [openai, setOpenai] = useState<any>(null);
  const dispatch = useDispatch();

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

  const sendMessage = (inputValue: string) => {
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    console.log(inputValue ? inputValue : "");
    dispatch(
      addMessage({
        value: inputValue,
        type: "text",
        role: "User",
        time: timeNow,
      })
    );
  };
  
 const getPreptorMessage = async (message: any) => {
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
      console.log("waiting...");
      setIsWaiting(true);
      await new Promise((resolve) => setTimeout(resolve, 5000));
      response = await openai.beta.threads.runs.retrieve(thread.id, run.id);
    }

    setIsWaiting(false);

    // Get the messages for the thread
    const messageList = await openai.beta.threads.messages.list(thread.id);

    // Find the last message for the current run
    const lastMessage = messageList.data
      .filter(
        (message: any) =>
          message.run_id === run.id && message.role === "assistant"
      )
      .pop();

    // Print the last message coming from the assistant
    if (lastMessage) {
      console.log(lastMessage.content[0]["text"].value);
      sendMessage(lastMessage.content[0]["text"].value, "AI");
    }
  }
};

export default usePreptor;
