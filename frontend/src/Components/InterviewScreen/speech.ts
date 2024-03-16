import { useEffect, useRef, useState } from "react";

const useSpeechToText = () => {
  const [isListening, setIsListening] = useState(false);
  const [trancript, setTranscript] = useState("");
  const recogRef = useRef<SpeechRecognition>(null);
  // let global: SpeechRecognition;

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) {
      return;
    }

    // global = new window.webkitSpeechRecognition();
    // recogRef.current = new window.webkitSpeechRecognition();
    // const recognition = recogRef.current;
    const recognition = new window.webkitSpeechRecognition();;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.onresult = (event) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++) {
        for (let j = 0; j < event.results[i].length; j++) {
          text += event.results[i][j].transcript;
        }
      }
      setTranscript(text);
    };

    recognition.onend = () => {
      setIsListening(false);
      setTranscript("");
    };

    recognition.onstart = () => {
      console.log("started");
    };

    return () => {
      recognition.stop();
    };
  }, []);

  const startListening = () => {
    if (recogRef.current && !isListening) {
      recogRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recogRef && recogRef.current !== null && isListening) {
      recogRef.current.stop();
      console.log("stopping");
      setIsListening(false);
    }
  };

  return {
    isListening,
    trancript,
    startListening,
    stopListening,
  };
};

export default useSpeechToText;
