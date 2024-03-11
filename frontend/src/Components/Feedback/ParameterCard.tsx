import React from 'react';

// Define an interface for the component props
interface CardProps {
  imageUrl: string;
  levelDescription: string;
  level: string;
}

const ParameterCard: React.FC<CardProps> = ({ imageUrl, levelDescription, level }) => {
  return (
    <div className="mx-2 my-2 flex flex-auto min-w-96 h-24 overflow-hidden rounded-lg border border-solid border-gray-300 bg-white shadow-lg">
      <div className="w-1/3 bg-cover" style={{ backgroundImage: `url('${imageUrl}')` }}></div>
      <div className="w-2/3 p-2 items-start justify-center">
        <p className="mt-2 text-xl text-gray-500">{levelDescription}</p>
        <h1 className="text-4xl font-bold text-gray-900">{level}</h1>
      </div>
    </div>
  );
};

export default ParameterCard;
