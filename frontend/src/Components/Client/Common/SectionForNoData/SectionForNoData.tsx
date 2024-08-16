import React from "react";
import { Tab } from "../../Dashboard/const";

interface NoDataProps {
    tab: Tab
}

const SectionForNoData: React.FC<NoDataProps> = ({ tab }) => {
  return (
    <div className="flex justify-center flex-col items-center gap-8">
      <img src="/assets/noCandidate.png" alt="" className="mt-12" />
      <h1 className="font-bold text-xl">Finding Candidate?</h1>
      <p className="mb-12 -mt-4 font-semibold">
        You don't have any candidate in the {tab} tab
      </p>
    </div>
  );
}

export default SectionForNoData;
