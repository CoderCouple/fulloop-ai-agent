import { useState, useEffect } from "react";
import { JobDetails } from "../../Store/jobSlice";

export const UseJobDetails = (job: JobDetails) => {
  const [editData, setEditData] = useState<JobDetails>({ ...job });
  const [newSkillAdded, setNewSkillAdded] = useState(false);
  const [newRequirementAdded, setNewRequirement] = useState(false);

  useEffect(() => {
    setEditData({ ...job });
  }, [job]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSkillChange = (index: number, value: string) => {
    const updatedSkills = editData.requiredSkills.map((skill, i) => (i === index ? value : skill));
    setEditData({ ...editData, requiredSkills: updatedSkills });
  };

  const addSkill = () => {
    setEditData({ ...editData, requiredSkills: [...editData.requiredSkills, ""] });
    setNewSkillAdded(true);
  };

  const saveNewSkill = () => {
    setNewSkillAdded(false);
  };

  const removeSkill = (index: number) => {
    const updatedSkills = editData.requiredSkills.filter((_, i) => i !== index);
    setEditData({ ...editData, requiredSkills: updatedSkills });
    setNewSkillAdded(false);
  };

  const handleRequirementChange = (index: number, value: string) => {
    const updatedRequirements = editData.requirements.map((req, i) => (i === index ? value : req));
    setEditData({ ...editData, requirements: updatedRequirements });
  };

  const addRequirement = () => {
    setEditData({ ...editData, requirements: [...editData.requirements, ""] });
    setNewRequirement(true);
  };

  const saveNewRequirement = () => {
    setNewRequirement(false);
  };

  const removeRequirement = (index: number) => {
    const updatedRequirements = editData.requirements.filter((_, i) => i !== index);
    setEditData({ ...editData, requirements: updatedRequirements });
    setNewRequirement(false);
  };

  return {
    editData,
    setEditData,
    newSkillAdded,
    setNewSkillAdded,
    newRequirementAdded,
    setNewRequirement,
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

export default UseJobDetails;