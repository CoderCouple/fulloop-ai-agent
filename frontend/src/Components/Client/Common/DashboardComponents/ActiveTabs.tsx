// components/ActiveTabs.tsx
import React from "react";
import { TabsEnum } from "./const";

interface Tab {
  label: string;
  value: TabsEnum;
}

interface ActiveTabsProps {
  activeTab: TabsEnum;
  setActiveTab: (tab: TabsEnum) => void;
  tabs: Tab[];
}

const ActiveTabs: React.FC<ActiveTabsProps> = ({ activeTab, setActiveTab, tabs }) => {
  return (
    <div className="flex justify-between sticky top-[49.5px] z-20 bg-white-50">
      <div className="flex space-x-8 mb-4">
        {tabs.map((tab) => (
          <div
            key={tab.value}
            className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
              activeTab === tab.value
                ? "text-primary-700"
                : "hover:text-primary-700"
            }`}
            onClick={() => setActiveTab(tab.value)}
          >
            <span>{tab.label}</span>
            {activeTab === tab.value && (
              <span
                className={`absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 ${
                  tab.value === TabsEnum.Prescreening
                    ? "w-[118%]"
                    : "w-[125%]"
                } bg-primary-700`}
              ></span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActiveTabs;
