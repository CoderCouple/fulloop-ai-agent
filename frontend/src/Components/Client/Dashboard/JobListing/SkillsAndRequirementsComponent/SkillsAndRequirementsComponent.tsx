import React from "react";

interface SkillsAndRequirementsComponentProps {
  items: string[];
  itemName: string;
  newItemAdded: boolean;
  handleItemChange: (index: number, value: string) => void;
  addItem: () => void;
  saveNewItem: () => void;
  removeItem: (index: number) => void;
}

const SkillsAndRequirementsComponent: React.FC<
  SkillsAndRequirementsComponentProps
> = ({
  items,
  itemName,
  newItemAdded,
  handleItemChange,
  addItem,
  saveNewItem,
  removeItem,
}) => {
  return (
    <div className="mb-2 w-full">
      <label className="text-black-800 w-full font-bold text-lg mb-2">
        {itemName}
      </label>
      <div className="flex flex-col w-full">
        {items.map((item, index) => (
          <div key={index} className="flex items-start mb-2">
            <input
              type="text"
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              className="bg-gray-100 border px-2 py-1 rounded-lg flex-1 mb-2 mr-4 outline-none focus:border-b-2 focus:border-primary-500"
            />
            <button
              onClick={() => removeItem(index)}
              className="bg-primary-500 text-white-50 px-2 py-1 rounded-md mr-4 hover:bg-primary-700 transition duration-300 hover:scale-105"
            >
              X
            </button>
          </div>
        ))}
        <div className="flex gap-4">
          <button
            onClick={addItem}
            className="bg-green-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-2 mb-2 hover:bg-green-600 transition duration-300"
          >
            Add {itemName}
          </button>
          {newItemAdded && (
            <button
              onClick={saveNewItem}
              className="bg-primary-500 text-white-50 px-2 py-1 rounded-md w-3/12 mt-2 mb-2 hover:bg-primary-600 transition duration-300"
            >
              Save {itemName}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillsAndRequirementsComponent;
