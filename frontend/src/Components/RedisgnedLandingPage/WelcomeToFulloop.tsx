import LooperCard from "@src/Shared/AvatarFrame/LooperCard";
import Carousel from "@src/Shared/Carousel/Carousel";
import React from "react";

const WelcomeToFulloop: React.FC = () => {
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
            <LooperCard
              imageUrl="assets/Loopers/LooperChip.png"
              iconUrl="assets/Icons/ConversationIcon.png"
              looperName="Looper Chip"
              looperRole="Tech Screening Expert"
              topLabel="FAANG Level Questions"
              bottomLeftLabel="Algorithm Optimization"
              bottomRightLabel="Problem Solving"
              isActive={false}
            />
            <LooperCard
              imageUrl="assets/Loopers/LooperPoppy.png"
              iconUrl="assets/Icons/DocIcon.png"
              looperName="Looper Poppy"
              looperRole="Resume Evaluation Expert"
              topLabel="Comprehensive Analysis"
              bottomLeftLabel="Feedback and Guidance"
              bottomRightLabel="Problem Solving"
              isActive={false}
            />
            <LooperCard
              imageUrl="assets/Loopers/LooperOlive.png"
              iconUrl="assets/Icons/ConversationIcon.png"
              looperName="Looper Olive"
              looperRole="System Design Interviewer"
              topLabel="FAANG Level Questions"
              bottomLeftLabel="In-depth Knowledge"
              bottomRightLabel="Interactive Sessions"
              isActive={false}
            />
            <LooperCard
              imageUrl="assets/Loopers/LooperCherry.png"
              iconUrl="assets/Icons/LaptopIcon.png"
              looperName="Looper Cherry"
              looperRole="Coding Interviewer"
              topLabel="FAANG Level Questions"
              bottomLeftLabel="In-depth Knowledge"
              bottomRightLabel="Problem Solving"
              isActive={false}
            />
          </Carousel>
        </div>
      </div>
    </div>
  );
};

export default WelcomeToFulloop;
