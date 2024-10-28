import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Combobox, ComboboxInput } from "@headlessui/react";
import {
  CandidateSearchRequest,
  postCandidateSearch,
} from "@src/Components/Client/api/API";
import Spinner from "@src/Shared/Spinner/Spinner";
import { IconEnum } from "@src/Components/Client/Dashboard/const";
import { CandidateApplicationTabs } from "@src/Components/Client/Common/Enums";
import { B2BRootState } from "@src/Components/Client/b2bStore";
import CandidateSummaryCard from "@src/Components/Client/RedesignedDashboard/Common/Components/CandidateSummaryCard";
import SectionForNoData from "@src/Components/Client/Common/SectionForNoData/SectionForNoData";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { fontSizes } from "@src/Shared/fontSizes";
import useTypewriter from "@src/Shared/Hooks/TypewriterEffect/typewriteEffect";

interface CandidateSearchPageProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const CandidateSearchPage: React.FC<CandidateSearchPageProps> = ({
  setSelectedIcon,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQueryUpdate, setSearchQueryUpdate] = useState("");
  const dispatch = useDispatch();
  const activeTab = CandidateApplicationTabs.OVERALL;

  const typingSpeed = 100;
  const pauseDuration = 1500;
  const sampleSearchQueries = [
    "Software engineer with 2+ years of experience",
    "Frontend developer with React and TypeScript experience",
    "Mobile developer proficient in Swift and Kotlin",
  ];

  const typewriterText = useTypewriter(
    sampleSearchQueries,
    typingSpeed,
    pauseDuration
  );

  let job_id = useSelector((state: B2BRootState) => state.job.selectedJobId);

  const candidateSummaries = useSelector(
    (state: B2BRootState) => state.candidateSummary.candidateSummaries
  );

  useEffect(() => {
    setSelectedIcon(IconEnum.ICON4);
    searchCandidate(searchQueryUpdate);
  }, [searchQueryUpdate]);

  const searchCandidate = async (
    query: string,
    jobId?: string,
    role?: string,
    company?: string[],
    skills?: string[],
    university?: string[],
    highestDegree?: string,
    topK?: number
  ) => {
    const requestPayload: CandidateSearchRequest = {
      query: query,
      role: role,
      company: company,
      skills: skills,
      university: university,
      highestDegree: highestDegree,
      jobId: jobId,
      topK: topK,
    };
    setLoading(true);
    await postCandidateSearch(dispatch, requestPayload);
    setLoading(false);
  };

  const [loading, setLoading] = useState(false);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      setSearchQueryUpdate(searchTerm);
    }
  };

  const handleSearchClick = () => {
    setSearchQueryUpdate(searchTerm);
  };

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 mb-10 min-w-max flex justify-center ">
        <div className="flex w-2/4 bg-white-50 border border-black-200 p-4 rounded-full">
          <Combobox>
            <button
              className="m-2"
              onClick={handleSearchClick}
              aria-label="Search">
              <MagnifyingGlassIcon className="h-6 w-6 text-black-800" />
            </button>
            <ComboboxInput
              className={clsx(
                "w-full items-center p-1 rounded-full focus:outline-none focus:ring-0",
                fontSizes["heading-6"]
              )}
              aria-label="Search candidates"
              placeholder={typewriterText}
              onChange={(event) => setSearchTerm(event.target.value)}
              onKeyDown={handleKeyDown}
              value={searchTerm}
            />
          </Combobox>
        </div>
      </div>
      <div>
        <div className="bg-white-50 rounded-2xl p-4 m-2">
          <div className="bg-white-50 pl-2.5 ml-0.5"></div>
          <div className="grid grid-cols-2 gap-4">
            {candidateSummaries.length > 0 ? (
              candidateSummaries.map((candidateSummary) => (
                <CandidateSummaryCard
                  isCandidateSearchView={true}
                  key={candidateSummary.candidateDetails.candidateId}
                  activeTab={activeTab}
                  jobId={job_id}
                  TotalScore={
                    candidateSummary.evaluationScores.overallScore
                      ? candidateSummary.evaluationScores.overallScore
                      : null
                  }
                  candidateSummary={candidateSummary}
                />
              ))
            ) : (
              <SectionForNoData tab={CandidateApplicationTabs.OVERALL} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CandidateSearchPage;