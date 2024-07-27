import React, { useState } from "react";
import { useTabPermissions } from "../../WhiteList/Permission";
import useJobDetails from "../UseJobDetails";
import { newJobTemplate } from "../JobTemplate";
import InputComponent from "@src/Shared/InputComponent/InputComponent";
import TextAreaComponent from "@src/Shared/TextAreaComponent/TextAreaComponent";
import DropDownSelectComponent from "@src/Shared/DropDownSelectComponent/DropDownSelectComponent";
import SkillsAndRequirementsComponent from "../SkillsAndRequirementsComponent/SkillsAndRequirementsComponent";
import SaveCancelButtons from "@src/Shared/SaveCancelButtonsComponent/SaveCancelButtonsComponent";
import {
  getJobDetailsApi,
  postJobDetails,
} from "@src/Components/Client/api/API";
import { useSelector, useDispatch } from "react-redux";
import { B2BRootState } from "@src/Components/Client/b2bStore";
import { setJobDetails } from "@src/Components/Client/Store/jobSlice";
import { GOD_MODE_CLIENT_ID } from "../../const";

interface AddNewJobComponentProps {
  setAddNewJob: (addNewJob: boolean) => void;
}

const AddNewJobComponent: React.FC<AddNewJobComponentProps> = ({
  setAddNewJob,
}) => {
  const [errors, setErrors] = useState<string[]>([]);

  const { isGodModeOn } = useTabPermissions();

  enum CLIENT {
    FULLOOP = "client_fulloop",
    EBAY = "client_ebay",
  }

  const {
    jobData: newJob,
    setJobData: setNewJob,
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
  } = useJobDetails(newJobTemplate);

  const selectedClientId = useSelector(
    (state: B2BRootState) => state.client.client_id
  );

  const dispatch = useDispatch();

  const fetchJobDetails = async (clientId: string) => {
    try {
      const response = await getJobDetailsApi(clientId);
      dispatch(setJobDetails(response.jobs));
    } catch (error) {
      console.error("Error fetching job details", error);
    }
  };

  const validateFields = (): boolean => {
    const errorMessages: string[] = [];
    if (!newJob.title) errorMessages.push("Job Title is required.");
    if (!newJob.employmentType)
      errorMessages.push("Employment Type is required.");
    if (!newJob.workplaceType)
      errorMessages.push("Workplace Type is required.");
    if (!newJob.workLevel) errorMessages.push("Work Level is required.");

    setErrors(errorMessages);
    return errorMessages.length === 0;
  };

  const handleSave = async () => {
    if (!validateFields()) return;

    try {
      const jobData = {
        ...newJob,
        clientId: isGodModeOn ? CLIENT.FULLOOP : CLIENT.EBAY,
      };

      const response = await postJobDetails(jobData);
      console.log(response);
      fetchJobDetails(isGodModeOn ? GOD_MODE_CLIENT_ID : selectedClientId);

      handleCancel();
    } catch (error) {
      console.error("Error saving job details:", error);
    }
  };

  const handleCancel = () => {
    setNewJob(newJobTemplate);
    setNewSkillAdded(false);
    setNewRequirementAdded(false);
    setAddNewJob(false);
  };

  return (
    <div className="flex-1 p-4 bg-white-50 h-screen border rounded-lg mt-8 ml-4 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
      <div className="flex flex-col">
        {errors.length > 0 && (
          <div className="mb-4 p-2 bg-red-100 text-red-700 border border-red-300 rounded-md">
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </div>
        )}
        <InputComponent
          label="Job Title *"
          name="title"
          value={newJob.title}
          onChange={handleInputChange}
        />
        <TextAreaComponent
          label="Job Description"
          name="jobDescription"
          value={newJob.jobDescription}
          onChange={handleInputChange}
          rows={8}
        />

        <InputComponent
          label="Years of Experience"
          name="yearsOfExperience"
          value={newJob.yearsOfExperience}
          onChange={handleInputChange}
        />
        <h1 className="my-4 font-bold text-lg">Location</h1>
        <div className="flex gap-4">
          <InputComponent
            label="City"
            name="city"
            value={newJob.location.city}
            onChange={(e) =>
              setNewJob({
                ...newJob,
                location: { ...newJob.location, city: e.target.value },
              })
            }
          />
          <InputComponent
            label="State"
            name="state"
            value={newJob.location.state}
            onChange={(e) =>
              setNewJob({
                ...newJob,
                location: { ...newJob.location, state: e.target.value },
              })
            }
          />
          <InputComponent
            label="Country"
            name="country"
            value={newJob.location.country}
            onChange={(e) =>
              setNewJob({
                ...newJob,
                location: { ...newJob.location, country: e.target.value },
              })
            }
          />
        </div>

        <div className="mb-2 w-3/5">
          <div className="mt-8">
            <DropDownSelectComponent
              label="Employment Type *"
              name="employmentType"
              value={newJob.employmentType}
              options={[
                { value: "FULL_TIME", label: "Full-time" },
                { value: "PART_TIME", label: "Part-time" },
                { value: "INTERN", label: "Intern" },
                { value: "CONTRACT", label: "Contract" },
              ]}
              onChange={handleInputChange}
            />
          </div>

          <div className="mt-8">
            <DropDownSelectComponent
              label="Workplace Type *"
              name="workplaceType"
              value={newJob.workplaceType}
              options={[
                { value: "ONSITE", label: "Onsite" },
                { value: "HYBRID", label: "Hybrid" },
                { value: "REMOTE", label: "Remote" },
              ]}
              onChange={handleInputChange}
            />
          </div>

          <div className="mt-8">
            <DropDownSelectComponent
              label="Work Level Type *"
              name="workLevel"
              value={newJob.workLevel}
              options={[
                { value: "JUNIOR", label: "Junior" },
                { value: "MIDLEVEL", label: "Mid-level" },
                { value: "SENIOR", label: "Senior" },
              ]}
              onChange={handleInputChange}
            />
          </div>

          <div className="mt-8">
            <InputComponent
              label="Role"
              name="role"
              value={newJob.role}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex gap-4 flex-col mt-8">
            <h1 className="font-bold text-lg">Salary</h1>
            <div className="flex justify-between gap-10 ">
              <DropDownSelectComponent
                label="Salary Type"
                name="type"
                value={newJob.salary.type}
                options={[
                  { value: "RANGE", label: "Range" },
                  { value: "STARTING_AT", label: "Starting At" },
                  { value: "UPTO", label: "Up To" },
                  { value: "EXACT", label: "Exact" },
                ]}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: { ...newJob.salary, type: e.target.value },
                  })
                }
              />
              <DropDownSelectComponent
                label="Salary Frequency"
                name="frequency"
                value={newJob.salary.frequency}
                options={[
                  { value: "YEARLY", label: "Yearly" },
                  { value: "MONTHLY", label: "Monthly" },
                  { value: "HOURLY", label: "Hourly" },
                ]}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: { ...newJob.salary, frequency: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex justify-between gap-8">
              <InputComponent
                label="Minimum Salary Amount"
                name="minAmount"
                value={newJob.salary.minAmount}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: {
                      ...newJob.salary,
                      minAmount: parseFloat(e.target.value),
                    },
                  })
                }
              />
              <InputComponent
                label="Maximum Salary Amount"
                name="maxAmount"
                value={newJob.salary.maxAmount}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: {
                      ...newJob.salary,
                      maxAmount: parseFloat(e.target.value),
                    },
                  })
                }
              />
            </div>
          </div>

          <div className="mt-8">
            <SkillsAndRequirementsComponent
              items={newJob.requiredSkills}
              itemName="Skill"
              newItemAdded={newSkillAdded}
              handleItemChange={handleSkillChange}
              addItem={addSkill}
              saveNewItem={saveNewSkill}
              removeItem={removeSkill}
            />
          </div>
        </div>
        <SkillsAndRequirementsComponent
          items={newJob.requirements}
          itemName="Requirement"
          newItemAdded={newRequirementAdded}
          handleItemChange={handleRequirementChange}
          addItem={addRequirement}
          saveNewItem={saveNewRequirement}
          removeItem={removeRequirement}
        />
      </div>

      <SaveCancelButtons handleSave={handleSave} handleCancel={handleCancel} />
    </div>
  );
};

export default AddNewJobComponent;
