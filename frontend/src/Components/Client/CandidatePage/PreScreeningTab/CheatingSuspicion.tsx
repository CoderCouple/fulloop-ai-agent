import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";

interface CheatingSuspicionProps {
  isEditMode: boolean;
  onSave: (suspicion: string | null) => void;
  setEditMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const CheatingSuspicion: React.FC<CheatingSuspicionProps> = ({
  isEditMode,
}) => {
  // Fetch the initial suspicion value from Redux store
  const initialSuspicion = useSelector(
    (state: B2BRootState) =>
      state.preScreenDetail.interviewerDetails?.suspicion ?? ""
  );

  // Initialize local state with the suspicion value from Redux store
  const [suspicion, setSuspicion] = useState<string | null>(initialSuspicion);

  // Update local state whenever the suspicion value from Redux store changes
  useEffect(() => {
    setSuspicion(initialSuspicion);
  }, [initialSuspicion]);

  const handleSuspicionClick = (level: string) => {
    setSuspicion(level);
  };

  return (
    <>
      <div className="mt-4">
        <h3 className="text-xl font-semibold mt-2 mb-2">
          Did you observe any suspicious behaviour?
        </h3>
        {isEditMode ? (
          <div className="flex space-x-2">
            <button
              className={`px-3 py-2 rounded-lg font-semibold ${
                suspicion === "No"
                  ? "bg-main-color-900 text-white-50"
                  : "bg-gray-200"
              }`}
              onClick={() => handleSuspicionClick("No")}
            >
              No
            </button>
            <button
              className={`px-3 py-2 rounded-lg font-semibold ${
                suspicion === "Maybe"
                  ? "bg-main-color-900 text-white-50"
                  : "bg-gray-200"
              }`}
              onClick={() => handleSuspicionClick("Maybe")}
            >
              Maybe
            </button>
            <button
              className={`px-3 py-2 rounded-lg font-semibold ${
                suspicion === "Definitely"
                  ? "bg-main-color-900 text-white-50"
                  : "bg-gray-200"
              }`}
              onClick={() => handleSuspicionClick("Definitely")}
            >
              Definitely
            </button>
          </div>
        ) : (
          <p className="text-gray-600">
            {suspicion || "No option selected yet"}
          </p>
        )}
      </div>
      {/* <div className="mt-4 ml-0">
        {isEditMode ? (
          <Button
            title="Save"
            className="ms-2"
            onClick={() => {
              onSave(suspicion);
              setEditMode(false);
            }}
          />
        ) : (
          <Button
            title="Edit"
            className="ms-2"
            onClick={() => setEditMode(true)}
          />
        )}
      </div> */}
    </>
  );
};

export default CheatingSuspicion;
