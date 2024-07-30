import LooperCard from "@src/Shared/AvatarFrame/LooperCard";
import Carousel from "@src/Shared/Carousel/Carousel";
import React from "react";

const WelcomeToFulloop: React.FC = () => {
  const LooperOptions = [
    {
      imageUrl: "assets/Loopers/LooperChip.png",
      iconUrl: "assets/Icons/LaptopIcon.png",
      looperName: "Chip",
      looperRole: "Coding Interview Looper",
      topLabel: "MAANG Level Questions",
      bottomLeftLabel: "Algorithm Optimization",
      bottomRightLabel: "Problem Solving",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperPoppy.png",
      iconUrl: "assets/Icons/DocIcon.png",
      looperName: "Poppy",
      looperRole: "Resume Evaluation Looper",
      topLabel: "Job Relevance",
      bottomLeftLabel: "Skills Relevance",
      bottomRightLabel: "Work Experience",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperOlive.png",
      iconUrl: "assets/Icons/ConversationIcon.png",
      looperName: "Olive",
      looperRole: "Tech Screening Looper",
      topLabel: "Subject Matter Expert",
      bottomLeftLabel: "Resume Authenticity",
      bottomRightLabel: "Communication",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperCherry.png",
      iconUrl: "assets/Icons/LaptopIcon.png",
      looperName: "Cherry",
      looperRole: "System Design Looper",
      topLabel: "System Architecture",
      bottomLeftLabel: "Scalability",
      bottomRightLabel: "Distributed Network",
      isActive: false,
    },
  ];
  return (
    <div className="bg-white-50 flex justify-center">
      <div className="md:w-[85%]">
        <div className="flex flex-col justify-center items-center bg-white-50 mb-4">
          <div className="bg-white-50 w-2/3 mb-4 pt-10">
            <p className="font-sans font-semibold text-center text-4xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
              AI Powered Tech Interviewers
            </p>
          </div>
          <div className="bg-white-50 w-2/3">
            <p className="font-sans font-normal text-center text-xl sm:text-xl md:text-2xl lg:text-3xl xl:text-3xl">
              <span>
                Accelerate hiring with automated tech interviews by our AI
                Loopers, featuring both
              </span>
              <span className="text-primary-900 font-semibold">
                {" "}
                auto-pilot{" "}
              </span>
              and{" "}
              <span className="text-primary-900 font-semibold">
                {" "}
                co-pilot
              </span>{" "}
              modes.
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center gap-x-4 bg-white-50">
          <Carousel>
            {LooperOptions.map((option) => (
              <LooperCard
                imageUrl={option.imageUrl}
                // iconUrl={option.iconUrl}
                looperName={option.looperName}
                looperRole={option.looperRole}
                // topLabel={option.topLabel}
                // bottomLeftLabel={option.bottomLeftLabel}
                // bottomRightLabel={option.bottomRightLabel}
                isActive={option.isActive}
              />
            ))}
          </Carousel>
        </div>
      </div>
    </div>
  );
};

export default WelcomeToFulloop;
