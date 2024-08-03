import { EllipsisHorizontalIcon } from "@heroicons/react/20/solid";
import { B2BRootState } from "@src/Components/Client/b2bStore";
import FileUpload from "@src/Components/Client/Dashboard/JobListing/FileUpload";
import { addJobAppliedCount } from "@src/Components/Client/Store/jobSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { EllipsisMenuOptions } from "../const";

interface MenuOption {
  text: string;
  onClickFunction?: () => void;
}

interface EllipsisMenuProps {
  options: MenuOption[];
}

const EllipsisMenu: React.FC<EllipsisMenuProps> = ({ options }) => {
  const dispatch = useDispatch();
  const selectedJobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );

  const updateJobAppliedCount = (count: number) => {
    dispatch(addJobAppliedCount({ jobId: selectedJobId, addCount: count }));
  };

  const {
    handleBulkUpload,
    toggleBulkUploadDropdown,
    isOpen,
    bulkUploadFileId,
    dropdownRef,
    fileInputRef,
    handleFileUploadClick,
  } = FileUpload(updateJobAppliedCount);

  return (
    <div
      ref={dropdownRef}
      className="relative border border-gray-400 rounded-full p-1 hover:bg-primary-700 hover:text-white-50 transition-all duration-300 cursor-pointer"
      onClick={toggleBulkUploadDropdown}
    >
      <EllipsisHorizontalIcon className="w-6 h-6 text-gray-800 hover:text-white-50 transition-all duration-300" />
      {bulkUploadFileId === selectedJobId && isOpen && (
        <div className="absolute bg-white-50 shadow-lg rounded-lg mt-2 right-0 text-black-950 z-10 w-44 border border-black-800">
          {options.map((option, index) => (
            <div className="">
              {option.text == EllipsisMenuOptions.RESUME_BULK_UPLOAD && (
                <div
                  key={index}
                  className="cursor-pointer hover:bg-gray-100 hover:rounded-lg p-2"
                  onClick={() => {
                    toggleBulkUploadDropdown; // Close the dropdown after click
                  }}
                >
                  <div onClick={handleFileUploadClick}>{option.text}</div>
                </div>
              )}
              {option.text == EllipsisMenuOptions.JOB_APPLICATION_LINK && (
                <div
                  key={index}
                  className="cursor-pointer border-t hover:bg-gray-100 hover:rounded-lg p-2"
                  onClick={() => {
                    toggleBulkUploadDropdown; // Close the dropdown after click
                  }}
                >
                  <div onClick={option.onClickFunction}>{option.text}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {/* Hidden file input */}
      <input
        type="file"
        multiple
        accept=".pdf, .doc, .docx, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ref={fileInputRef}
        className="hidden"
        onChange={handleBulkUpload}
      />
    </div>
  );
};

export default EllipsisMenu;
