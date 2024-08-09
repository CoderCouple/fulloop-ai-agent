import React, { useState } from "react";

interface JobApplicationLinkProps {
  link: string;
}

const JobApplicationLink: React.FC<JobApplicationLinkProps> = ({ link }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = () => {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <input
          type="text"
          name="link"
          id="link"
          value={link}
          readOnly
          className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white"
        />
      </div>
      <button
        onClick={handleCopyClick}
        className="w-full text-white-50 bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
      >
        {copied ? "Copied!" : "Copy Link"}
      </button>
    </div>
  );
};

export default JobApplicationLink;
