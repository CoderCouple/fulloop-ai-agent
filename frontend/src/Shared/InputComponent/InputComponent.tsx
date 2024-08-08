import React from "react";

interface InputComponentProps {
  label: string;
  name: string;
  value?: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputComponent: React.FC<InputComponentProps> = ({
  label,
  name,
  value,
  onChange,
}) => {
  return (
    <div className="mb-2">
      <label className="text-black-800 font-bold text-lg mb-2 w-full">
        {label}
      </label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className="bg-gray-100 border px-2 py-1 rounded-lg w-full outline-none focus:border-b-2 focus:border-primary-800"
      />
    </div>
  );
};

export default InputComponent;
