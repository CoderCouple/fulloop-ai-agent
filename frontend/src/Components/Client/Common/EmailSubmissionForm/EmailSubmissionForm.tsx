import React, { useState } from "react";
import { saveClientEmailForDemo } from "@src/Components/RedisgnedLandingPage/api/API";
import SubmissionFeedbackView from "../SubmissionFeedbackView/SubmissionFeedbackView";
import Button from "@src/Shared/Button/Button";

const EmailSubmissionForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handleButtonClick = (event: React.FormEvent) => {
    event.preventDefault();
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
        <form className="space-y-4" onSubmit={handleButtonClick}>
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
          <Button
            title="Submit"
            className="w-full focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
          ></Button>
        </form>
      )}
    </>
  );
};

export default EmailSubmissionForm;
