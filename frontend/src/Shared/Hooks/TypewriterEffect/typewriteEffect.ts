import { useEffect, useState } from "react";

const useTypewriter = (
  texts: string[],
  typingSpeed: number,
  pauseDuration: number
) => {
  const [displayedText, setDisplayedText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    let typingInterval: NodeJS.Timeout;

    if (charIndex < texts[textIndex].length) {
      typingInterval = setInterval(() => {
        setDisplayedText((prev) => prev + texts[textIndex][charIndex]);
        setCharIndex((prev) => prev + 1);
      }, typingSpeed);
    } else {
      setTimeout(() => {
        setTextIndex((prevIndex) => (prevIndex + 1) % texts.length);
        setDisplayedText("");
        setCharIndex(0);
      }, pauseDuration);
    }

    return () => clearInterval(typingInterval);
  }, [texts, textIndex, charIndex, typingSpeed, pauseDuration]);

  return displayedText;
};

export default useTypewriter;
