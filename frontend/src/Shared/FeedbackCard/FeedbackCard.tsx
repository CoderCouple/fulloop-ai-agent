import { Menu } from "@headlessui/react";
import { EllipsisVerticalIcon } from "@heroicons/react/20/solid";
import HalfDoughnutChart from "@src/Shared/ProgressBarAndChart/HalfDoughnutChart";
import ProgressBarCard from "@src/Shared/ProgressBarAndChart/ProgressBarCard";

interface ProgressBarData {
  title: string;
  value: number;
  max: number;
}

interface MenuItem {
  label: string;
  href: string;
}

interface FeedbackCardProps {
  title: string;
  progressBarData: ProgressBarData[];
  menuItems: MenuItem[];
  score: number;
  maxScore: number;
}

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function FeedbackCard({
  title,
  progressBarData,
  menuItems,
  score,
  maxScore,
}: FeedbackCardProps) {
  return (
    <div className="bg-white-50 rounded-lg px-4 py-5 sm:px-6 min-w-[300px] flex-1">
      <div className="flex justify-between space-x-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-lg text-gray-900">{title}</p>
        </div>
        <div className="flex flex-shrink-0 self-center">
          <Menu as="div" className="relative inline-block text-left">
            <div>
              <Menu.Button className="-m-2 flex items-center rounded-full p-2 text-gray-900 hover:text-gray-600">
                <span className="sr-only">Open options</span>
                <EllipsisVerticalIcon className="h-6 w-6" aria-hidden="true" />
              </Menu.Button>
            </div>
            <Menu.Items className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white border-t border-r border-l border-gray-150 focus:outline-none">
              <div className="py-1">
                {menuItems.map((item, index) => (
                  <Menu.Item key={index}>
                    {({ active }) => (
                      <a
                        href={item.href}
                        className={classNames(
                          active
                            ? "bg-white-100 text-gray-900"
                            : "text-gray-700",
                          "flex px-4 py-2 text-sm shadow-lg border-b border-gray-100 bg-white-50"
                        )}
                      >
                        <span>{item.label}</span>
                      </a>
                    )}
                  </Menu.Item>
                ))}
              </div>
            </Menu.Items>
          </Menu>
        </div>
      </div>
      <div className="flex justify-center mt-4 p-5">
        <HalfDoughnutChart value={score} max={maxScore} circumference={180} />
      </div>
      <div className="p-6 mt-4 space-y-4">
        {progressBarData.map((data, index) => (
          <ProgressBarCard
            key={index}
            title={data.title}
            value={data.value}
            max={data.max}
          />
        ))}
      </div>
    </div>
  );
}
