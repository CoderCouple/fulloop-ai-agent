import React from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";

interface SearchBarProps {
  candidates: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCandidate: any;
  setSelectedCandidate: (candidate: any) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  candidates,
  searchTerm,
  setSearchTerm,
  selectedCandidate,
  setSelectedCandidate,
}) => {
  const filteredCandidates = candidates.reduce(
    (res: typeof candidates, candidateSummary) => {
      const candidateName =
        candidateSummary.candidateDetails.name.toLowerCase();
      if (
        candidateName.includes(searchTerm.toLowerCase()) &&
        !res.some(
          (c) => c.candidateDetails.name.toLowerCase() === candidateName
        )
      ) {
        res.push(candidateSummary);
      }
      return res;
    },
    []
  );

  return (
    <div className="w-full bg-white-50">
      <Combobox
        value={selectedCandidate}
        onChange={(candidate) => {
          setSelectedCandidate(candidate);
          setSearchTerm(candidate.candidateDetails.name);
        }}>
        <ComboboxInput
          className="w-full border border-black-200 rounded-md p-1"
          aria-label="Search candidates"
          placeholder="Search candidates..."
          onChange={(event) => setSearchTerm(event.target.value)}
          value={searchTerm}
        />
        <ComboboxOptions>
          {filteredCandidates.map((candidateSummary) => (
            <ComboboxOption
              key={candidateSummary.candidateDetails.candidateId}
              value={candidateSummary}
              className="data-[focus]:bg-blue-100 z-40 cursor-pointer">
              {candidateSummary.candidateDetails.name}
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </Combobox>
    </div>
  );
};

export default SearchBar;
