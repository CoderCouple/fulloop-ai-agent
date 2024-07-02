import { useEffect } from "react";
import Prism from "prismjs";
import "prismjs/themes/prism.css";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";

interface CodingWindowProps {
  code: string;
}

const CodingWindow = ({ code }: CodingWindowProps) => {
  useEffect(() => {
    Prism.highlightAll();
  }, [code]);

  return (
    <div className="flex w-full h-full pb-4">
      <pre className="flex-1 h-full bg-blue-400">
        <code className="language-py bg-red-300">{code}</code>
      </pre>
    </div>
  );
};

export default CodingWindow;
