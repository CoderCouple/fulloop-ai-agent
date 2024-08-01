import clsx from "clsx";
import React from "react";

interface ContactCardProps {
  className?: string;
}

const ContactCard: React.FC<ContactCardProps> = ({ className }) => {
  const handleContactClick = () => {
    window.location.href =
      "mailto:support@fulloop.ai?subject=I%20want%20to%20know%20more.";
  };

  return (
    <div
      id="contactUs"
      className={clsx(
        "bg-primary-700 text-white p-10 rounded-md flex flex-col md:flex-row justify-between items-center w-full",
        className
      )}
    >
      <div>
        <h2 className="text-2xl font-bold text-white-50">
          Save your employees time & accelerate the hiring process by joining
          Loopers
        </h2>
        <p className="mt-2 mb-5 text-white-50">
          Join the revolution of AI interviews for smarter and seamless hiring.
        </p>
      </div>
      <button
        className="bg-white-50 text-indigo-600 py-2 px-4 rounded-full font-semibold hover:bg-gray-100 ml-4"
        onClick={handleContactClick}
      >
        Contact Us
      </button>
    </div>
  );
};

export default ContactCard;
