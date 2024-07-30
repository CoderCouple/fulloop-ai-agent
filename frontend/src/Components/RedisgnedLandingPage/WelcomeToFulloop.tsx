import LooperCard from "@src/Shared/AvatarFrame/LooperCard";
import Carousel from "@src/Shared/Carousel/Carousel";
import React from "react";

const WelcomeToFulloop: React.FC = () => {
  const LooperOptions = [
    {
      imageUrl: "assets/Loopers/LooperChip.png",
      iconUrl: "assets/Icons/LaptopIcon.png",
      looperName: "Looper Chip",
      looperRole: "Coding Interviewer",
      topLabel: "MAANG Level Questions",
      bottomLeftLabel: "Algorithm Optimization",
      bottomRightLabel: "Problem Solving",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperPoppy.png",
      iconUrl: "assets/Icons/DocIcon.png",
      looperName: "Looper Poppy",
      looperRole: "Resume Evaluation Expert",
      topLabel: "Job Relevance",
      bottomLeftLabel: "Skills Relevance",
      bottomRightLabel: "Work Experience",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperOlive.png",
      iconUrl: "assets/Icons/ConversationIcon.png",
      looperName: "Looper Olive",
      looperRole: "Tech Screening Expert",
      topLabel: "Subject Matter Expert",
      bottomLeftLabel: "Resume Authenticity",
      bottomRightLabel: "Communication",
      isActive: false,
    },
    {
      imageUrl: "assets/Loopers/LooperCherry.png",
      iconUrl: "assets/Icons/LaptopIcon.png",
      looperName: "Looper Cherry",
      looperRole: "System Design Interviewer",
      topLabel: "System Architecture",
      bottomLeftLabel: "Scalability",
      bottomRightLabel: "Distributed Network",
      isActive: false,
    },
  ];
  return (
    <div className="bg-white-50 flex justify-center">
      <div className=" pb-1 md:w-[85%]">
        <div className="flex flex-col justify-center items-center bg-white-50 mb-4">
          <div className="bg-white-50 w-2/3 mb-4 pt-10">
            <p className="font-sans font-semibold text-[42px] leading-[48px] text-center">
              <span>Conduct tech interviews to hire in </span>
              <span className="line-through text-gray-300">months</span>
              <span> days with our AI Loopers</span>
            </p>
          </div>
          <div className="bg-white-50 w-2/3">
            <p className="font-sans font-semibold text-center">
              AI Loopers can take live technical interviews, like screening and
              coding, to provide comprehensive feedback on each candidate and
              help you make smart hiring decisions quickly.
            </p>
          </div>
        </div>
        <div className="flex justify-center items-center gap-x-4 bg-white-50 mb-4">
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
