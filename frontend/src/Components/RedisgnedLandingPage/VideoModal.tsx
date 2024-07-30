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
    <div className="flex items-center justify-center bg-white-50 w-full">
      <div
        className="relative w-[85%] max-sm:w-[85%] max-sm:h-[200px] rounded-3xl mt-10 mb-10 flex justify-center items-center group hover:cursor-pointer"
        onClick={openModal}
      >
        <img
          src="assets/Dashboard.png"
          alt="Video Thumbnail"
          width="85%"
          className="rounded-3xl max-lg:object-cover border-2 border-primary-600 pt-2"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-3xl">
          <div className="relative items-center w-24 h-24 rounded-full flex justify-center focus:outline-none z-10 bg-primary-700 group-hover:bg-primary-500 transition-transform transform group-hover:scale-110">
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
              <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="35" fill="white" />
                <path d="M50 40 L80 60 L50 80 Z" fill="gray" />
                <path
                  id="circlePath"
                  d="M 60, 60 m -45, 0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0"
                  fill="none"
                />
                <text fontSize="14" fill="white">
                  <textPath
                    href="#circlePath"
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    - How it works - How it works - How it works
                  </textPath>
                </text>
              </svg>
            </div>
          </div>
        </div>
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
