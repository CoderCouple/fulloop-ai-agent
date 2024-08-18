/*
 * Work In Progress
 */

import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { B2BRootState } from "@src/Components/Client/b2bStore";
import { CandidateApplicationTabs } from "@src/Components/Client/Common/Enums";
// import { setFilterConditions } from "@src/Components/Client/Store/candidateSummarySlice";
import Dropdown from "@src/Shared/Components/Dropdown/Dropdown";
import { useState } from "react";
import { useSelector } from "react-redux";

interface FilterModalProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onApply: (
    condition: string,
    conditionValue: string,
    conditionValue2: string,
    sortOrder: string
  ) => void;
  activeTab: CandidateApplicationTabs;
}

const equalityOptions = [
  { value: "No Condition", name: "No Condition" },
  { value: "==", name: "== equal to" },
  { value: "!=", name: "== not equal to" },
];

const TabToColumnsMap = {
  [CandidateApplicationTabs.OVERALL]: [
    { value: "overallScore", name: "Overall" },
    { value: "resumeOverall", name: "Resume" },
    { value: "preScreenOverall", name: "PreScreen" },
    { value: "codingOverall", name: "Coding" },
  ],
  [CandidateApplicationTabs.RESUME]: [
    { value: "yearsOfExperience", name: "" },
    { value: "overall", name: "" },
    { value: "relevanceToJD", name: "" },
    { value: "education", name: "" },
    { value: "workExperience", name: "" },
    { value: "certifications", name: "" },
  ],
  [CandidateApplicationTabs.PRESCREENING]: [
    { value: "overall", name: "" },
    { value: "subjectMatterExpertise", name: "" },
    { value: "primarySkillLevel", name: "" },
    { value: "resumeAuthenticity", name: "" },
    { value: "communication", name: "" },
    { value: "conceptClarity", name: "" },
  ],
  [CandidateApplicationTabs.CODING]: [
    { value: "overall", name: "" },
    { value: "problemSolving", name: "" },
    { value: "coding", name: "" },
    { value: "timeManagement", name: "" },
    { value: "debugging", name: "" },
    { value: "optimization", name: "" },
    { value: "communication", name: "" },
  ],
  [CandidateApplicationTabs.SHORTLISTED]: [
    { value: "overallScore", name: "" },
    { value: "resumeOverall", name: "" },
    { value: "preScreenOverall", name: "" },
    { value: "codingOverall", name: "" },
  ],
  [CandidateApplicationTabs.REJECTED]: [
    { value: "overallScore", name: "" },
    { value: "resumeOverall", name: "" },
    { value: "preScreenOverall", name: "" },
    { value: "codingOverall", name: "" },
  ],
};

const FilterModal = ({ open, setOpen }: FilterModalProps) => {
  const tab = useSelector((state: B2BRootState) => state.candidateSummary.tab);
  const [condition, setCondition] = useState({
    value: "No Condition",
    name: "No Condition",
  });
  const [conditionValue, setConditionValue] = useState(TabToColumnsMap[tab][0]);
  // const [conditionValue2, setConditionValue2] = useState<string>("");
  // const [sortOrder, setSortOrder] = useState<string>("ascending");
  // const dispatch = useDispatch();
  // const scoreType = useSelector(
  //   (state: B2BRootState) => state.candidateSummary.filterConditions.scoreType
  // );

  const handleConditionChange = (event: { value: string; name: string }) => {
    setCondition(event);
    setConditionValue({ value: "", name: "" });
    // setConditionValue2("");
  };

  // const handleApply = () => {
  //   dispatch(
  //     setFilterConditions({
  //       condition: condition.value,
  //       conditionValue: conditionValue.value,
  //       conditionValue2: conditionValue2,
  //       sortOrder: sortOrder,
  //     })
  //   );
  //   onApply(condition.value, conditionValue.value, conditionValue2, sortOrder);
  //   setOpen(false);
  // };

  return (
    <Dialog open={open} onClose={setOpen} className="relative z-10">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
      />

      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <DialogPanel
            transition
            className="w-[80%] relative transform rounded-lg bg-white-50 px-4 pb-4 pt-5 text-left shadow-xl transition-all data-[closed]:translate-y-4 data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in sm:my-8 sm:w-full sm:max-w-sm sm:p-6 data-[closed]:sm:translate-y-0 data-[closed]:sm:scale-95"
          >
            <div>
              <div className="">
                <DialogTitle
                  as="h3"
                  className="text-lg font-semibold leading-6 text-gray-900"
                >
                  Filter
                </DialogTitle>
                <div className="mt-2">
                  <Dropdown
                    inputList={equalityOptions}
                    selectedValue={condition}
                    title="Equality"
                    onSelectOption={handleConditionChange}
                  />
                </div>
                <div className="mt-2">
                  <Dropdown
                    inputList={TabToColumnsMap[tab]}
                    selectedValue={conditionValue}
                    title="Select Column"
                    onSelectOption={(e) => setConditionValue(e)}
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 sm:mt-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Go back to dashboard
              </button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default FilterModal;
