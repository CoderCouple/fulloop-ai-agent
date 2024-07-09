import {
  ChartPieIcon,
  HomeIcon,
  UserGroupIcon,
  PuzzlePieceIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useState } from "react";
import { Link } from "react-router-dom";

const navigation = [
  { name: "Dashboard", href: "#", icon: HomeIcon },
  {
    name: "Analytics",
    href: "#",
    icon: ChartPieIcon,
  },
  {
    name: "Practice",
    href: "#",
    icon: PuzzlePieceIcon,
  },
  {
    name: "Referrals",
    href: "#",
    icon: UserGroupIcon,
  },
];

const SideBar = () => {
  const [page, setPage] = useState("Dashboard");

  return (
    <div className="transition-all ease-in-out  duration-300 flex flex-col gap-y-5 overflow-y-auto bg-main-color-900 pt-2 px-6 group w-20 hover:w-44 h-auto ">
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    onClick={() => setPage(item.name)}
                    className={clsx(
                      page === item.name
                        ? "bg-white"
                        : "hover:bg-main-color-100",
                      "group/page flex gap-x-3 rounded-md p-2.5 my-3 text-sm leading-6 font-semibold text-gray-700"
                    )}
                  >
                    <item.icon
                      className={clsx(
                        "h-6 w-6 shrink-0",
                        page === item.name
                          ? "text-main-color-800"
                          : "group-hover/page:text-main-color-800 text-white"
                      )}
                      aria-hidden="true"
                    />
                    <div
                      className={clsx(
                        page === item.name
                          ? "text-main-color-900"
                          : "text-white",
                        "hidden group-hover:contents group-hover/page:text-main-color-900"
                      )}
                    >
                      {item.name}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default SideBar;
