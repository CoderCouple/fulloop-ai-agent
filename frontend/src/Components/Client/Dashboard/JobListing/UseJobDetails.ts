import { useState, useEffect } from "react";
import { JobDetails } from "../../Store/jobSlice";

const useJobDetails = (initialJob: JobDetails) => {
  const [jobData, setJobData] = useState<JobDetails>({ ...initialJob });
  const [newSkillAdded, setNewSkillAdded] = useState(false);
  const [newRequirementAdded, setNewRequirementAdded] = useState(false);

  useEffect(() => {
    setJobData({ ...initialJob });
  }, [initialJob]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setJobData((prevState) => ({
      ...prevState,
      [name]: value,
      location: name === "location" ? { ...prevState.location, city: value } : prevState.location, 
    }));
  };

  const handleSkillChange = (index: number, value: string) => {
    const updatedSkills = jobData.requiredSkills.map((skill, i) => (i === index ? value : skill));
    setJobData((prevState) => ({ ...prevState, requiredSkills: updatedSkills }));
  };

  const addSkill = () => {
    setJobData((prevState) => ({ ...prevState, requiredSkills: [...prevState.requiredSkills, ""] }));
    setNewSkillAdded(true);
  };

  const saveNewSkill = () => {
    setNewSkillAdded(false);
  };

  const removeSkill = (index: number) => {
    const updatedSkills = jobData.requiredSkills.filter((_, i) => i !== index);
    setJobData((prevState) => ({ ...prevState, requiredSkills: updatedSkills }));
    setNewSkillAdded(false);
  };

  const handleRequirementChange = (index: number, value: string) => {
    const updatedRequirements = jobData.requirements.map((req, i) => (i === index ? value : req));
    setJobData((prevState) => ({ ...prevState, requirements: updatedRequirements }));
  };

  const addRequirement = () => {
    setJobData((prevState) => ({ ...prevState, requirements: [...prevState.requirements, ""] }));
    setNewRequirementAdded(true);
  };

  const saveNewRequirement = () => {
    setNewRequirementAdded(false);
  };

  const removeRequirement = (index: number) => {
    const updatedRequirements = jobData.requirements.filter((_, i) => i !== index);
    setJobData((prevState) => ({ ...prevState, requirements: updatedRequirements }));
    setNewRequirementAdded(false);
  };

  return {
    jobData,
    setJobData,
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
  };
};

export default useJobDetails;
