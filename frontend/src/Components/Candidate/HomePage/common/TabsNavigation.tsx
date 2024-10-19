import clsx from "clsx";
import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { fontSizes } from "@src/Shared/fontSizes";

type TabsNavigationProps = {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
};

const Tabs = {
  [CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW]: "Resume Review",
  [CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW]: "Pre-Screening",
  [CANDIDATE_HOME_SCREEN_TABS.CODING]: "Coding",
  [CANDIDATE_HOME_SCREEN_TABS.FEEDBACK]: "Feedback",
};

const TabsNavigation = ({
  currentTab = CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW,
  setCurrentTab,
}: TabsNavigationProps) => {
  return (
    <nav className="-mb-px flex items-center xl:pl-12 w-full max-w-7xl rounded-full">
      {Object.entries(Tabs).map(([tab_enum, tab_name], index) => (
        <div
          key={tab_name}
          className={clsx(
            "flex items-center w-3/12 text-nowrap",
            currentTab === tab_enum ? "text-primary-800" : "text-gray-500",
            index !== Object.keys(Tabs).length - 1
              ? "xl:before:mx-8 after:bg-primary-200 after:mx-4 xl:after:mx-8"
              : "",
            "cursor-pointer"
          )}
          onClick={() => setCurrentTab(tab_enum)}>
          <div
            className={clsx(
              "font-medium flex items-center",
              fontSizes["heading-5"]
            )}>
            <span
              className={clsx(
                "w-6 h-6 flex justify-center items-center mr-3 lg:w-14 lg:h-14 rounded-full",
                fontSizes["heading-5"],
                currentTab === tab_enum
                  ? "bg-primary-800 text-white-50"
                  : "bg-primary-100 text-gray-500"
              )}>
              {index + 1}
            </span>
            {tab_name}
          </div>
        </div>
      ))}
    </nav>
  );
};

export default TabsNavigation;
