import React, { useState } from "react";

interface VideoComponentProps {
  url: string;
}

const VideoComponent: React.FC<VideoComponentProps> = ({ url }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const handleClickOutside = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  };

  return (
    <div className="flex items-center justify-center bg-white-50">
      <div className="relative w-[65%] h-[40em] max-sm:w-[85%] max-sm:h-[200px] flex items-center justify-center rounded-3xl mt-10 mb-10 border-2 border-primary-600">
        <img
          src="assets/Dashboard.png"
          alt="Video Thumbnail"
          className="absolute w-full h-[97%] object-fill rounded-3xl max-lg:object-cover"
        />
        <button
          onClick={openModal}
          className="w-16 h-16 bg-main-color-800 rounded-xl flex items-center justify-center focus:outline-none z-10"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8 text-white"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      </div>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-white-50"
          onClick={handleClickOutside}
        >
          <div className="relative w-[50%] h-[600px] bg-black-950 rounded-lg">
            <button
              onClick={closeModal}
              className="absolute top-0 right-0 mt-2 mr-2 text-white-50 text-2xl"
            >
              &times;
            </button>
            <iframe
              src={url}
              frameBorder="0"
              allowFullScreen
              title="Loom Video"
              className="rounded-lg w-full h-full"
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoComponent;
