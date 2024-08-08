import React from "react";
import SecondaryButton from "../Button/SecondaryButton";

interface SaveCancelButtonsProps {
  handleSave: () => void;
  handleCancel: () => void;
}

const SaveCancelButtons: React.FC<SaveCancelButtonsProps> = ({
  handleSave,
  handleCancel,
}) => {
  return (
    <div className="flex gap-4 justify-end mb-8">
      <button
        onClick={handleSave}
        className="px-4 py-2 bg-primary-900 text-white-50 font-bold rounded-md flex items-center gap-1 hover:bg-primary-800 transition duration-300"
      >
        Save
      </button>
      <SecondaryButton title="Cancel" onClick={handleCancel}></SecondaryButton>
    </div>
  );
};

export default SaveCancelButtons;
