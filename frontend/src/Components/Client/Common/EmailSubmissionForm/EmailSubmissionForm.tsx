import React, { useState } from "react";
import { saveClientEmailForDemo } from "@src/Components/RedisgnedLandingPage/api/API";
import SubmissionFeedbackView from "../SubmissionFeedbackView/SubmissionFeedbackView";
const EmailSubmissionForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handleButtonClick = () => {
    if (email) {
      saveClientEmailForDemo(email);
      setSubmitted(true);
    }
  };

  return (
    <>
      {submitted ? (
        <SubmissionFeedbackView popupModal />
      ) : (
        <form className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Your email
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={email}
              onChange={handleInputChange}
              className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white"
              placeholder="name@company.com"
              required
            />
          </div>
          <button
            title="Submit"
            onClick={handleButtonClick}
            className="w-full focus:ring-4 bg-primary-900 text-white-50 hover:bg-primary-800 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300"
          >
            Submit
          </button>
        </form>
      )}
    </>
  );
};

export default EmailSubmissionForm;
