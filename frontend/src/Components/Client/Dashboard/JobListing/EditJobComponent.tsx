import React from "react";
import { JobDetails, updateJobDetails } from "../../Store/jobSlice";
import { useDispatch } from "react-redux";
import UseJobDetails from "./UseJobDetails";
import TextAreaComponent from "@src/Shared/TextAreaComponent/TextAreaComponent";
import DropDownSelectComponent from "@src/Shared/DropDownSelectComponent/DropDownSelectComponent";
import InputComponent from "@src/Shared/InputComponent/InputComponent";

interface EditJobComponentProps {
  job: JobDetails;
  onSave: () => void;
  onCancel: () => void;
}

const EditJobComponent: React.FC<EditJobComponentProps> = ({
  job,
  onSave,
  onCancel,
}) => {
  const dispatch = useDispatch();

  const {
    handleInputChange,
    handleSkillChange,
    addSkill,
    saveNewSkill,
    removeSkill,
    handleRequirementChange,
    addRequirement,
    saveNewRequirement,
    removeRequirement,
    editData,
    setEditData,
    newSkillAdded,
    setNewSkillAdded,
    newRequirementAdded,
    setNewRequirement,
  } = UseJobDetails(job);

  const handleSave = () => {
    dispatch(updateJobDetails(editData));
    onSave();
  };

  const handleCancel = () => {
    onCancel();
    setEditData({ ...job });
    setNewSkillAdded(false);
    setNewRequirement(false);
  };

  return (
    <div className="flex flex-col">
      <TextAreaComponent
        label="Job Description"
        name="jobSummary"
        value={editData.jobSummary}
        onChange={handleInputChange}
        rows={8}
      />
      <div className=" mb-2 w-2/5">
        <DropDownSelectComponent
          label="Employment Type"
          name="employmentType"
          value={editData.employmentType}
          options={[
            { value: "FULLTIME", label: "Full-time" },
            { value: "PARTTIME", label: "Part-time" },
            { value: "INTERN", label: "Intern" },
            { value: "CONTRACT", label: "Contract" },
          ]}
          onChange={handleInputChange}
        />
        
        <InputComponent
          label="Role"
          name="role"
          value={editData.role}
          onChange={handleInputChange}
        />
        
        {/* Skills */}

        <label className="text-black-800 w-full font-bold text-lg mb-2">
          Skills
        </label>
        <div className="flex flex-col w-full">
          {editData.requiredSkills.map((skill, index) => (
            <div key={index} className="flex items-start mb-2">
              <input
                type="text"
                value={skill}
                onChange={(e) => handleSkillChange(index, e.target.value)}
                className="bg-gray-100 border px-2 py-1 rounded-lg flex-1 mb-2 mr-4 outline-none focus:border-b-2 focus:border-primary-500"
              />
              <button
                onClick={() => removeSkill(index)}
                className="bg-primary-500 text-white-50 px-2 py-1 rounded-md mr-4 hover:bg-primary-700 transition duration-300 hover:scale-105"
              >
                X
              </button>
            </div>
          ))}
          <div className="flex gap-4">
            <button
              onClick={addSkill}
              className="bg-green-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-2 mb-2 hover:bg-green-600 transition duration-300"
            >
              Add Skill
            </button>
            {newSkillAdded && (
              <button
                onClick={saveNewSkill}
                className="bg-primary-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-2 mb-2 hover:bg-primary-600 transition duration-300"
              >
                Save Skill
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Requirements */}

      <h3 className="text-xl font-semibold mb-2">Requirements</h3>
      <ul className="list-none text-gray-700 mb-8">
        {editData.requirements.map((requirement, index) => (
          <div key={index} className="flex items-center">
            <input
              type="text"
              value={requirement}
              onChange={(e) => handleRequirementChange(index, e.target.value)}
              className="bg-gray-100 border px-2 py-1 m-1 rounded-lg flex-1 outline-none focus:border-b-2 focus:border-primary-500"
            />
            <button
              onClick={() => removeRequirement(index)}
              className="bg-primary-500 text-white-50 px-2 py-1 rounded-md hover:bg-primary-700 transition duration-300 hover:scale-105"
            >
              X
            </button>
          </div>
        ))}
        <div className="flex gap-4">
          <button
            onClick={addRequirement}
            className="bg-green-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-4 mb-4 hover:bg-green-600 transition duration-300"
          >
            Add Requirement
          </button>
          {newRequirementAdded && (
            <button
              onClick={saveNewRequirement}
              className="bg-primary-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-4 mb-4 hover:bg-primary-600 transition duration-300"
            >
              Save Requirement
            </button>
          )}
        </div>
      </ul>

      {/* Save and Cancel */}
      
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
    </div>
  );
};

export default EditJobComponent;
