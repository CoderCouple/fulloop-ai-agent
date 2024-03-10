// Define an interface for the component props
interface CardProps {
  imageUrl: string;
  levelDescription: string;
  level: string;
}

const ParameterCard: React.FC<CardProps> = ({
  imageUrl,
  levelDescription,
  level,
}) => {
  return (
    <div className="flex rounded-lg border border-solid border-gray-200 bg-white shadow-sm h-32">
      {/* logo.png is temporary */}
      <img
        width={100}
        height={100}
        src={imageUrl}
        alt=""
        className="w-auto h-auto"
      />
      <div className="p-2 items-start justify-center h-24">
        <p className="mt-2 text-xl text-gray-500">{levelDescription}</p>
        <h1 className="text-4xl font-bold text-gray-900">{level}</h1>
      </div>
    </div>
  );
};

export default ParameterCard;
