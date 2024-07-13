import MainContent from "./MainContent";

interface JobDescriptionProps {
  selectedIcon: number,
  setSelectedIcon: (iconId: number) => void;
}

const JobDescription: React.FC<JobDescriptionProps> = ({ selectedIcon, setSelectedIcon }) => {

  return (
    <div className="h-screen flex flex-col ">
      <div className="flex flex-1 overflow-hidden">
        {/* <div className="sticky top-0 h-screen">
          <SideBar
            selectedIcon={selectedIcon}
            setSelectedIcon={setSelectedIcon}
          />
        </div> */}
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

export default JobDescription
