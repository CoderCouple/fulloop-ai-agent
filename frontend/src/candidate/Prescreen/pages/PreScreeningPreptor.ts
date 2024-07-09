import axios from "axios";
import { prescreen_assisstant_prompt } from "../PreScreeningAssistant";
//import useFirebase from "@src/firebase/hooks/UseFirebase";

const usePreptor = () => {
//   const [isWaiting, setIsWaiting] = useState(false);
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

  const getMessageJson = (question: string, answer: string) => [
    {
      "role": "system",
      "content": `${prescreen_assisstant_prompt}`
    },
    {
      "role": "assistant",
      "content": `"${question}"`
      
    }, {
      "role": "user",
      "content": `"${answer}"`
    }
  ]

  

  // Function to send message and receive completion
  const getPreptorMessage = async (question: string, answer: string) => {
    console.log(`Question: ${question} Answer: ${answer}`);
    // setIsWaiting(true);
    const messageToAI = getMessageJson(question, answer);

    console.log(`msgToAI: ${messageToAI}`);

    try {
      const response = await axiosInstance.post("/chat/completions", {
        model: "gpt-4-turbo-preview",
        messages: messageToAI,
      });

     console.log(`response = ${response}`);

      return response.data.choices[0].message.content;
      //console.log(lastMessage);
    } catch (error) {
      console.error("Error fetching chat completion:", error);
    }
    // setIsWaiting(false);
    //firebase.saveState();
  };

  return {
    // isWaiting,
    getPreptorMessage  
  };
};

export default usePreptor;