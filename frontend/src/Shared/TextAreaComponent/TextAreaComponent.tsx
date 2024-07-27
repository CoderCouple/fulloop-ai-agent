import React from "react";

interface TextAreaComponentProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows: number
}

const TextAreaComponent: React.FC<TextAreaComponentProps> = ({ label, name, value, onChange, rows }) => {
  return (
    <div className="mb-4">
      <label className="text-black-900 font-bold text-lg mb-2">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        className="p-2 border rounded-md w-full outline-none focus:border-b-2 focus:border-primary-500"
        rows={rows}
      />
    </div>
  );
};

export default TextAreaComponent;
