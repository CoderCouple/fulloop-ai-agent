import { useState } from 'react';
import { saveClientEmailForDemo } from './api/API';

export const DEMO_BOOKING_SUBMIT_MESSAGE = "Thank you! We will connect with you.";
export const DEMO_BOOKING_PLACEHOLDER_MESSAGE = "Enter your email";
export const DEMO_BOOKING_BUTTON_MESSAGE = "Book Demo Now";

const DemoBookingForm = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (event: { target: { value: string }; }) => {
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
    <div className="lg:hidden fixed bottom-5 right-5 flex items-center border-2 border-gray-500 shadow-md rounded-full z-10">
      {submitted ? (
        <div className="flex items-center bg-white-50 p-4 rounded-full shadow-md">
          <div className="bg-green-500 text-white-50 p-3 rounded-full flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <p className="ml-3 text-gray-800">{DEMO_BOOKING_SUBMIT_MESSAGE}</p>
        </div>
      ) : (
        <form onSubmit={handleButtonClick} className="relative">
          <input
            type="email"
            value={email}
            onChange={handleInputChange}
            placeholder={DEMO_BOOKING_PLACEHOLDER_MESSAGE}
            required
            className="p-2 px-6 w-[20em] rounded-3xl border-none outline-none text-base pr-24"
          />
          <button
            type="submit"
            className="absolute right-0 top-0 bottom-0 bg-primary-900 text-white-50 p-2 px-4 rounded-3xl text-base cursor-pointer outline-none"
          >
            {DEMO_BOOKING_BUTTON_MESSAGE}
          </button>
        </form>
      )}
    </div>
  );
};

export default DemoBookingForm;