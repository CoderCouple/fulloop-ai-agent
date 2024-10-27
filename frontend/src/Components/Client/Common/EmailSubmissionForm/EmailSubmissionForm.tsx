import React, { useState } from "react";
import { saveClientEmailForDemo } from "@src/Components/RedisgnedLandingPage/api/API";
import SubmissionFeedbackView from "../SubmissionFeedbackView/SubmissionFeedbackView";
import { UserRole } from "@src/Components/Client/Common/Enums";

const EmailSubmissionForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [contactNumber, setcontactNumber] = useState("");
  const [selectedDropDownOption, setSelectedDropDownOption] = useState(
    UserRole.INVESTOR
  );
  const [submitted, setSubmitted] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [contactError, setContactError] = useState("");

  const dropDownOptions = [
    { value: UserRole.INVESTOR, label: "Investor" },
    { value: UserRole.FOUNDER, label: "Founder" },
    { value: UserRole.STUDENT, label: "Student" },
    { value: UserRole.EMPLOYEE, label: "Employee" },
  ];

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.name === "email") {
      setEmail(event.target.value);
    } else if (event.target.name === "name") {
      setName(event.target.value);
    } else if (event.target.name === "contactNumber") {
      setcontactNumber(event.target.value);
    }
  };

  const validateContactNumber = (number: string) => {
    const regex = /^\(?([0-9]{3})\)?[-.]?([0-9]{3})[-.]?([0-9]{4})$/;
    return regex.test(number);
  };

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDropDownOption(event.target.value as UserRole);
  };

  const handleButtonClick = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    setEmailError("");
    setContactError("");

    if (!email || !validateEmail(email)) {
      setEmailError("Please enter a valid email address.");
    }

    if (contactNumber && !validateContactNumber(contactNumber)) {
      setContactError("Please enter a valid contact number.");
    }

    if (
      email &&
      validateEmail(email) &&
      (!contactNumber || validateContactNumber(contactNumber))
    ) {
      try {
        await saveClientEmailForDemo(
          email,
          name,
          contactNumber,
          selectedDropDownOption
        );
        setSubmitted(true);
      } catch (error) {
        console.error("Error saving client email:", error);
        setSubmitError("Submission failed. Please try again.");
      }
    } else {
      setSubmitted(false);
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
              htmlFor="name"
              className="block mb-2 text-sm font-medium text-gray-900">
              Name:
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={name}
              onChange={handleInputChange}
              className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
              placeholder="Enter your name"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-medium text-gray-900">
              Email:
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={email}
              onChange={handleInputChange}
              className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
              placeholder="name@company.com"
              required
            />
            {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
          </div>
          <div>
            <label
              htmlFor="contactNumber"
              className="block mb-2 text-sm font-medium text-gray-900">
              Contact Number:
            </label>
            <input
              type="tel"
              name="contactNumber"
              id="contactNumber"
              value={contactNumber}
              onChange={handleInputChange}
              className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
              placeholder="(123) 456-7890"
            />
            {contactError && (
              <p className="text-red-500 text-sm">{contactError}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="dropDownOptions"
              className="block mb-2 text-sm font-medium text-gray-900">
              I am a:
            </label>
            <select
              name="dropDownOptions"
              id="dropDownOptions"
              value={selectedDropDownOption}
              onChange={handleSelectChange}
              className="bg-gray-50 border outline-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5">
              {dropDownOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button
            title="Submit"
            onClick={handleButtonClick}
            className="w-full focus:ring-4 bg-primary-900 text-white-50 hover:bg-primary-800 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300">
            Submit
          </button>
          {submitError && (
            <p className="flex justify-center text-red-500 text-md mt-2">
              {submitError}
            </p>
          )}
        </form>
      )}
    </>
  );
};

export default EmailSubmissionForm;
