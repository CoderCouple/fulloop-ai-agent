import React from "react";
import { MAX_SKILLS_DISPLAY_LIMIT } from "@src/Components/Client/Common/const";

interface SkillsListProps {
  skills: string[];
}

const SkillsList: React.FC<SkillsListProps> = ({ skills }) => {
  const topSkills = skills.slice(0, MAX_SKILLS_DISPLAY_LIMIT);
  return (
    <div className="flex flex-wrap">
      {topSkills.map((skill, index) => (
        <div
          key={index}
          className="flex items-center text-secondary-700 mr-2 mb-2">
          {index > 0 && (
            <span className="w-1.5 h-1.5 bg-secondary-700 rounded-full mr-2" />
          )}
          <span>{skill}</span>
        </div>
      ))}
    </div>
  );
};

export default SkillsList;
