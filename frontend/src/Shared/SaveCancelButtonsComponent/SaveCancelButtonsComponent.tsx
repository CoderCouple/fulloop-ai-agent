import React from "react";

interface SaveCancelButtonsProps {
  handleSave: () => void;
  handleCancel: () => void;
}

const SaveCancelButtons: React.FC<SaveCancelButtonsProps> = ({ handleSave, handleCancel }) => {
  return (
    <div className="flex gap-4 justify-end mb-8">
      <button
        onClick={handleSave}
        className="px-4 py-2 bg-green-500 text-white-50 font-bold rounded-md flex items-center gap-1 hover:bg-green-700 transition duration-300"
      >
        Save
      </button>
      <button
        onClick={handleCancel}
        className="px-4 py-2 bg-primary-500 text-white-50 font-bold rounded-md flex items-center gap-1 hover:bg-red-700 transition duration-300"
      >
        Cancel
      </button>
    </div>
  );
};

export default SaveCancelButtons;
