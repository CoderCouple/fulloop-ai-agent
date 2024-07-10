import FeedbackTab from "@src/Components/Candidate/CodingInterview/FeedbackScreen/FeedbackTab/FeedbackTab";
import Solution from "@src/Components/Candidate/CodingInterview/FeedbackScreen/SolutionTab/Solution";
import Transcript from "@src/Components/Candidate/CodingInterview/FeedbackScreen/TranscriptTab/Transcript";
import clsx from "clsx";
import React, { ReactNode, useState, HTMLAttributes } from "react";

enum TABS {
  TRANSCRIPT = "Transcript",
  FEEDBACK = "Feedback",
  SOLUTION = "Solution",
}

type TabProps = {
  title: string;
  icon: string;
  children?: ReactNode;
} & HTMLAttributes<HTMLLIElement>;

export const Tab: React.FC<TabProps> = ({
  title,
  icon,
  children,
  ...props
}) => {
  return (
    <li className="me-2" {...props}>
      <button className="inline-flex items-center justify-center border-b-2 border-transparent rounded-t-lg group text-xl">
        <img src={icon} alt="" className="w-5 h-5 me-2" />
        {/* Use <img> for SVG icon */}
        {title}
      </button>
      <div>{children}</div>
    </li>
  );
};

type TabsProps = {
  children: React.ReactElement<TabProps>[];
};

export const Tabs: React.FC<TabsProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState(children[0].props.title);

  return (
    <div className=" justify-start items-start flex flex-col w-full">
      <div className="mb-5 mt-2">
        <ul className="flex flex-wrap text-sm font-medium text-center text-gray-500 dark:text-gray-400 gap-5">
          {React.Children.map(children, (child) =>
            React.cloneElement(child, {
              onClick: () => setActiveTab(child.props.title),
              "aria-current":
                activeTab === child.props.title ? "page" : undefined,
              className: clsx(
                activeTab === child.props.title
                  ? "text-main-color-900 text-center border-main-color-900"
                  : "border-transparent",
                "pb-4 text-center hover:text-main-color-600 hover:border-main-color-600 dark:hover:text-main-color-600 inline-flex items-center justify-center border-b-2 rounded-t-lg active group"
              ),
            })
          )}
        </ul>
      </div>

      <div className="flex flex-col w-full">
        {activeTab === TABS.FEEDBACK && <FeedbackTab />}
      </div>
      <div className="flex flex-col w-full ">
        {activeTab === TABS.SOLUTION && <Solution />}
      </div>
      <div className="flex flex-col w-full">
        {activeTab === TABS.TRANSCRIPT && <Transcript />}
      </div>
    </div>
  );
};
