interface CardData {
  imageUrl: string;
  levelDescription: string;
  level: string;
}

const cardsData: CardData[] = [
  {
    imageUrl: "https://gravatar.com/avatar/example1?s=200&d=robohash&r=x",
    levelDescription: "Difficulty Level",
    level: "High",
  },
  {
    imageUrl: "https://gravatar.com/avatar/example2?s=200&d=robohash&r=x",
    levelDescription: "Difficulty Level",
    level: "Medium",
  },
  {
    imageUrl: "https://gravatar.com/avatar/example1?s=200&d=robohash&r=x",
    levelDescription: "Difficulty Level",
    level: "High",
  },
  {
    imageUrl: "https://gravatar.com/avatar/example2?s=200&d=robohash&r=x",
    levelDescription: "Difficulty Level",
    level: "Medium",
  },
  // Add more card objects as needed
];

export default function Feedback() {
  return (
    <div className="w-full p-8">
      <div className="shadow sm:rounded-3xl w-full p-6 gap-2 flex bg-white-50 ">
        {/* <UserProfile { profileImageUrl="https://gravatar.com/avatar/df3669997d0b73724ccd55b4cb3b31d2?s=800&d=mp&r=x", name="Sunil", percentage, status} /> */}
        <div className="w-full grid grid-cols-2 gap-2 h-fit">
          {cardsData.map((card, index) => ( 1
            // <ParameterCard
            //   key={index}
            //   imageUrl={card.imageUrl}
            //   levelDescription={card.levelDescription}
            //   level={card.level}
            // />
          ))}
        </div>
      </div>
    </div>
  );
}
