import { DEMO_BOOKING_SUBMIT_MESSAGE } from "@src/Components/RedisgnedLandingPage/DemoBookingForm";
import React from "react";

interface SubmissionFeedbackProps {
    popupModal?: boolean
}

const SubmissionFeedbackView: React.FC<SubmissionFeedbackProps>  = ({ popupModal }) => {
  return (
    <div className={`flex items-center bg-white-50 p-4 rounded-full shadow-md mt-6 ${popupModal ? "border border-primary-700" : ""}`}>
      <div className="bg-green-500 text-white-50 p-3 rounded-full flex-shrink-0">
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 13l4 4L19 7"
          ></path>
        </svg>
      </div>
      <p className="ml-3 text-gray-800">{DEMO_BOOKING_SUBMIT_MESSAGE}</p>
    </div>
  );
}

export default SubmissionFeedbackView
