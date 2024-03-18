import React from "react";

// Define an interface for the component props
export interface CardProps {
  cardImageUrl: string;
  cardType: string;
  segments: CardSegments[]; // Corrected to an array of CardSegments
}

export interface CardSegments {
  segmentKey: string;
  segmentValue: string;
}

const PerformanceCard: React.FC<CardProps> = (prop) => {
  return (
    <div className="flex flex-col items-start justify-start box-border min-w-[20rem] max-w-[20rem] mx-5 my-5">
      <div className="self-stretch rounded-xl hover:bg-stone-100 bg-neutral-white shadow-[0px_0px_4px_rgba(0,_0,_0,_0.5)] flex flex-row items-start justify-start py-[1rem] px-[1rem] gap-[1rem_1rem]">
        <div className="w-[5rem] flex flex-col items-center justify-center box-border text-[1rem]">
          <div className="self-stretch flex flex-col items-center justify-center gap-[0.5rem_0rem]">
            <div className="flex flex-row items-start justify-start">
              <img
                className="h-[4rem] w-[4rem] relative rounded-xl overflow-hidden"
                loading="lazy"
                alt=""
                src={prop.cardImageUrl}
              />
            </div>
            <div className="self-stretch flex flex-row items-center justify-center">
              <div className="flex-1 relative leading-[150%] text-center  font-medium ">
                {prop.cardType}
              </div>
            </div>
          </div>
        </div>
        {prop.segments.map((item) => (
          <div className="flex flex-row items-centre justify-centre">
            <div className="flex flex-col items-centre justify-centre gap-[1.5rem_1rem]">
              <div className="flex justify-center items-center text-sm text-slate-500">
                {item.segmentKey}
              </div>
              <div className="w-[5rem] flex justify-center items-center box-border text-main-color">
                <div className="flex leading-[150%] font-bold">
                  {item.segmentValue}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PerformanceCard;
