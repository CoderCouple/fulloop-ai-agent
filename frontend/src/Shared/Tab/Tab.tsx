import React, { ReactNode, useState, FunctionComponent, HTMLAttributes } from 'react';

type TabProps = {
    title: string;
    icon: string; 
    children?: ReactNode;
  } & HTMLAttributes<HTMLLIElement>;
  
  export const Tab: React.FC<TabProps> = ({ title, icon, children, ...props }) => {
    return (
      <li className="me-2" {...props}>
        <button className="inline-flex items-center justify-center p-4 border-b-2 border-transparent rounded-t-lg group">
          <img src={icon} alt="" className="w-4 h-4 me-2" /> {/* Use <img> for SVG icon */}
          {title}
        </button>
        <div>{children}</div>
      </li>
    );
  };

type TabsProps = {
  children: React.ReactElement<TabProps>[];
};

//hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 

export const Tabs: React.FC<TabsProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState(children[0].props.title);

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 ">
      <ul className="flex flex-wrap -mb-px text-sm font-medium text-center text-gray-500 dark:text-gray-400 ">
        {React.Children.map(children, (child) =>
          React.cloneElement(child, {
            onClick: () => setActiveTab(child.props.title),
            'aria-current': activeTab === child.props.title ? 'page' : undefined,
            className: `${activeTab === child.props.title ? 'text-main-color-900 text-center border-main-color-900 dark:text-blue-500 dark:border-blue-500' : 'border-transparent'}   text-center hover:text-main-color-600 hover:border-main-color-600 dark:hover:text-main-color-600 inline-flex items-center justify-center p-4 border-b-2 rounded-t-lg active group`,
          })
        )}
      </ul>
      <div className="p-4">
        {React.Children.map(children, (child) =>
          activeTab === child.props.title ? child.props.children : null
        )}
      </div>
    </div>
  );
};
