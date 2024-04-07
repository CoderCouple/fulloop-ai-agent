import { useEffect, useState } from "react";
import OpenAI from "openai";
import { useDispatch } from "react-redux";
import { addMessage } from "@src/app/features/sessionSlice";
import { getVoices, speak } from "./Speaker";

const usePreptor = () => {
  //@ts-ignore
  const [isWaiting, setIsWaiting] = useState<boolean>(false);
  const [assistantId, setAssistantId] = useState<string>("");
  const [thread, setThread] = useState<any>(null);
  const [openai, setOpenai] = useState<any>(null);
  const dispatch = useDispatch();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    setVoices(getVoices());
  }, []);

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

  const handleSpeak = (message:string) => {
    if (voices.length > 0) {
      const voice = voices[0]; // Using the first voice for simplicity
      const rate = 1;
      const pitch = 1;
      const volume = 1;
      speak(message, voice, rate, pitch, volume); // Use the default text
    }
  };

  //  @ts-ignore
  const getPreptorMessage = async (message: String) => {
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

    // Print the last message coming from the assistant

    if (preptorMessage) {
      const date = new Date();
      const timeNow = date.getHours() + ":" + date.getMinutes();
      dispatch(
        addMessage({
          value: preptorMessage,
          type: "text",
          role: "AI",
          time: timeNow,
        })
      );
      handleSpeak("Text-to-speech allows you to listen to stories on Medium, voiced by a computer-generated voice. You must have a Medium account with an active membership subscription in order to listen to stories. Learn more about becoming a Medium member. To listen to a story, click the Listen button below the story title")
    }

    return preptorMessage;
  };

  return { isWaiting, getPreptorMessage };
};

export default usePreptor;
