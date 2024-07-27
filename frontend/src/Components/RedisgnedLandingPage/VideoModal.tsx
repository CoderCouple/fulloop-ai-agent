import { PlayIcon } from "@heroicons/react/16/solid";
import { useState } from "react";

const VideoComponent = () => {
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
    <div className="flex items-center justify-center bg-white-50 w-full ">
      <div className="relative w-[85%] max-sm:w-[85%] max-sm:h-[200px] rounded-3xl mt-10 mb-10 flex justify-center items-center">
        <img
          src="assets/Dashboard.png"
          alt="Video Thumbnail"
          width="85%"
          className="rounded-3xl max-lg:object-cover border-2 border-primary-600 pt-2"
        />
        <button
          onClick={openModal}
          className="absolute items-center w-12 h-12 rounded-xl flex justify-center focus:outline-none z-10 bg-primary-600 cursor-pointer"
        >
          <PlayIcon className="h-5 w-5 text-white-50" />
        </button>
      </div>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-white-50 w-full"
          onClick={handleClickOutside}
        >
          <div className="relative bg-black-950 rounded-lg flex w-[85%] md:h-[85%] max-md:h-[50%]">
            <button
              onClick={closeModal}
              className="absolute top-0 right-0 mt-2 mr-2 text-white-50 text-2xl"
            >
              &times;
            </button>
            <iframe
              src="https://www.youtube.com/embed/MIMZ0eiDLXM?si=3nKk1YnXtQteHVqX&rel=0&autoplay=1"
              frameBorder="0"
              allowFullScreen
              title="Loom Video"
              width="100%"
              height="100%"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoComponent;
