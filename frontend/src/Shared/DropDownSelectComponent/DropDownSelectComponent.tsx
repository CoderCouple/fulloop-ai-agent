import React from "react";

interface DropDownSelectComponentProps {
  label: string;
  name: string;
  value?: string;
  options: { value: string; label: string }[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const DropDownSelectComponent: React.FC<DropDownSelectComponentProps> = ({ label, name, value, options, onChange }) => {
  return (
    <div className="mb-2">
      <label className="text-black-800 font-bold text-lg mb-2">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="bg-gray-100 border px-2 py-1 rounded-lg w-full"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default DropDownSelectComponent;
