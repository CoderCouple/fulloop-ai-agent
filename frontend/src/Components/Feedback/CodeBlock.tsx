import React, { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';

interface CodeBlockProps {
  code: string;
  language?: string; // Optional prop to specify the language
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code = 'console.log("Hello World")', language = 'javascript' }) => {
  const codeRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    // Highlighting the whole block instead of individual lines
    const highlight = async () => {
        await Prism.highlightAll(); 
      };
      //highlight();
    if (codeRef.current) {
        highlight();
      //Prism.highlightElement(codeRef.current, false);
    }
  }, [code]);

  const copyToClipboard = () => {
    if (codeRef.current) {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        selection.removeAllRanges();
        selection.addRange(range);

        try {
          document.execCommand('copy');
          selection.removeAllRanges();
          console.log('Code copied to clipboard!');
        } catch (err) {
          console.error('Failed to copy: ', err);
        }
      }
    }
  };

  return (
    <div className="relative p-4 bg-white rounded-lg overflow-auto border border-gray-700 pt-8">
      <button
        onClick={copyToClipboard}
        className="absolute top-2 right-2 text-xs py-1 px-2 bg-gray-700 text-white rounded hover:bg-gray-600 focus:outline-none"
      >
        Copy
      </button>
      <div className="flex">
        <div className="text-gray-500 select-none p-5" >
          {code.split('\n').map((_, index) => (
            <div key={index} className="text-right">{index + 1}</div>
          ))}
        </div>
        <pre className="flex-1 text-black text-sm overflow-auto border box-border rounded-lg" ref={codeRef}>
          <code className={`language-${language}`}>
            {code.trim()}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
