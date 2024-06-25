import { useState } from "react";
import TopBar from "./TopBar";
import SideBar from "../../Shared/SideBar/SideBar";
import MainContent from "./MainContent";

export default function JobDescription() {
  const [selectedIcon, setSelectedIcon] = useState(1);

  return (
    <div className="h-screen flex flex-col scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <div className="sticky top-0 h-screen">
          <SideBar
            selectedIcon={selectedIcon}
            setSelectedIcon={setSelectedIcon}
          />
        </div>
        <div className="flex-1 overflow-y-auto">
          <MainContent
            selectedIcon={selectedIcon}
            setSelectedIcon={setSelectedIcon}
          />
        </div>
      </div>
    </div>
  );
}
