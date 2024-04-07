import React, { useEffect, useRef } from "react";
import Prism from "prismjs";
//import "prismjs/themes/prism-solarizedlight.css";

import "prismjs/themes/prism-okaidia.css";
//https://unpkg.com/browse/prismjs@1.29.0/themes/
interface CodeBlockProps {
  code: string;
  language?: string; // Optional prop to specify the language
}

const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
}) => {
  const codeRef = useRef<HTMLPreElement | null>(null);
  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightAll(); // Use Prism.highlightAllUnder for a specific element
    }
  }, []);

  const copyToClipboard = () => {
    if (codeRef.current) {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        selection.removeAllRanges();
        selection.addRange(range);

        try {
          document.execCommand("copy");
          selection.removeAllRanges();
        } catch (err) {
          console.error("Failed to copy: ", err);
        }
      }
    }
  };

  return (
    <div className="relative m-2 p-5 bg-white rounded-lg overflow-auto border border-gray-700 pt-10">
      <button
        onClick={copyToClipboard}
        className="absolute top-2 right-2 text-md  text-slate-50 py-1 px-2 bg-main-color-800 rounded hover:bg-main-color-900 focus:outline-none"
      >
        Copy
      </button>
      <div className="flex">
        <div className="text-gray-500 select-none p-5">
          {code.split("\n").map((_, index) => (
            <div key={index} className="text-right">
              {index + 1}
            </div>
          ))}
        </div>
        <pre
         className={`language-${language} flex-1 text-black text-sm overflow-auto border box-border rounded-lg`}
         ref={codeRef}
        >
          <code className={`language-${'language'}`}>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
