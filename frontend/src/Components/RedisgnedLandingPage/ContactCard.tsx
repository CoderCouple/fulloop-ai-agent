import clsx from "clsx";
import React, { useState } from "react";
import PopupModal from "../Client/Common/Modal/PopupModal";
import EmailSubmissionForm from "../Client/Common/EmailSubmissionForm/EmailSubmissionForm";

interface ContactCardProps {
  className?: string;
}

const ContactCard: React.FC<ContactCardProps> = ({ className }) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="relative">
      <div
        id="contactUs"
        className={clsx(
          "bg-primary-700 text-white p-10 rounded-md flex flex-col md:flex-row justify-between items-center w-full",
          className
        )}
      >
        <div>
          <h2 className="text-2xl font-bold text-white-50">
            Accelerate your hiring process. Save employees' time by joining the
            Loopers.
          </h2>
          <p className="mt-2 mb-5 text-white-50">
            Join the revolution of AI interviews for smarter and seamless
            hiring.
          </p>
        </div>
        <button
          className="bg-white-50 text-indigo-600 py-2 px-4 rounded-full font-semibold hover:bg-gray-100 ml-4"
          onClick={openModal}
        >
          Contact Us
        </button>
      </div>
      {isModalOpen && (
        <PopupModal
          isOpen={isModalOpen}
          onClose={closeModal}
          title="Request Demo"
        >
          <EmailSubmissionForm />
        </PopupModal>
      )}
    </div>
  );
};

export default ContactCard;
