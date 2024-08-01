import React from "react";
import { JobDetails, updateJobDetails } from "../../Store/jobSlice";
import { useDispatch } from "react-redux";
import useJobDetails from "./UseJobDetails";
import TextAreaComponent from "@src/Shared/TextAreaComponent/TextAreaComponent";
import DropDownSelectComponent from "@src/Shared/DropDownSelectComponent/DropDownSelectComponent";
import InputComponent from "@src/Shared/InputComponent/InputComponent";
import SkillsAndRequirementsComponent from "./SkillsAndRequirementsComponent/SkillsAndRequirementsComponent";
import SaveCancelButtons from "@src/Shared/SaveCancelButtonsComponent/SaveCancelButtonsComponent";
import { updateJobDetailsApi } from "../../api/API";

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
    jobData: editData,
    setJobData: setEditData,
    newSkillAdded,
    setNewSkillAdded,
    newRequirementAdded,
    setNewRequirementAdded,
    handleInputChange,
    handleSkillChange,
    addSkill,
    saveNewSkill,
    removeSkill,
    handleRequirementChange,
    addRequirement,
    saveNewRequirement,
    removeRequirement,
  } = useJobDetails(job);

  const handleSave = async () => {
    dispatch(updateJobDetails(editData));
    onSave();

    try {
      await updateJobDetailsApi(job.jobId, editData);
      dispatch(updateJobDetails(editData));
      onSave();
    } catch (error) {
      console.log("Error updating job details:", error)
    }
  };

  const handleCancel = () => {
    onCancel();
    setEditData({ ...job });
    setNewSkillAdded(false);
    setNewRequirementAdded(false);
  };

  return (
    <div className="flex flex-col">
      <TextAreaComponent
        label="Job Description"
        name="jobDescription"
        value={editData.jobDescription}
        onChange={handleInputChange}
        rows={8}
      />
      <div className="mb-2 w-2/5">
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
        <SkillsAndRequirementsComponent
          items={editData.requiredSkills}
          itemName="Skill"
          newItemAdded={newSkillAdded}
          handleItemChange={handleSkillChange}
          addItem={addSkill}
          saveNewItem={saveNewSkill}
          removeItem={removeSkill}
        />
        
      </div>
      <SkillsAndRequirementsComponent
        items={editData.requirements}
        itemName="Requirement"
        newItemAdded={newRequirementAdded}
        handleItemChange={handleRequirementChange}
        addItem={addRequirement}
        saveNewItem={saveNewRequirement}
        removeItem={removeRequirement}
      />
      
      <SaveCancelButtons handleSave={handleSave} handleCancel={handleCancel}/>
    </div>
  );
};

export default EditJobComponent;
