import { useState } from "react";
import clsx from "clsx";
import { EllipsisVerticalIcon } from "@heroicons/react/20/solid";

interface EllipsisMenuButtonProps<T> {
  options: T[];
  onSelect: (option: T) => void;
  iconSize?: string;
  getIconForOption?: (option: T) => React.ElementType | null;
  formatOption?: (option: T) => string;
}

const EllipsisMenuButton = <T extends string>({
  options,
  onSelect,
  iconSize = "w-6 h-6",
  getIconForOption,
  formatOption = (option) => option,
}: EllipsisMenuButtonProps<T>) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuClick = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleOptionClick = (option: T) => {
    onSelect(option);
    setIsMenuOpen(false);
  };

  const handleMouseEnter = () => {
    setIsMenuOpen(true);
  };

  const handleMouseLeave = () => {
    setIsMenuOpen(false);
  };

  return (
    <div className="relative">
      <EllipsisVerticalIcon
        className={clsx(iconSize, "text-gray-500 cursor-pointer")}
        onClick={handleMenuClick}
      />
      {isMenuOpen && (
        <div
          className="absolute right-0 mt-2 w-60 bg-white-50 shadow-lg rounded-md z-10"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <ul className="divide-y divide-gray-200">
            {options.map((option, index) => {
              const Icon = getIconForOption ? getIconForOption(option) : null;
              return (
                <li
                  key={index}
                  className="cursor-pointer px-4 py-2 hover:bg-gray-100 transition-colors duration-150 flex items-center space-x-2"
                  onClick={() => handleOptionClick(option)}
                >
                  {Icon && <Icon className="text-primary-900 h-5 w-5" />}
                  <span>{formatOption(option)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default EllipsisMenuButton;
