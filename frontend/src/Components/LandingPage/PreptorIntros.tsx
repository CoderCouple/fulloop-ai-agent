import clsx from "clsx";

const PreptorInfo = [
  {
    id: 1,
    name: "AI Preptor Sunil",
    subtitle: "System Design Interviewer from Amazon, Ebay, Yahoo",
    description:
      "Sunils is a full stack engineer with extensive experience in all aspects of software engineering - backend, frontend and even mobile. He imparts his senior engineer knowledge to his preptor who takes you to the depths of system design.",
    imageUrl: "/src/assets/LandingPage/SunilAIFace.png",
  },
  {
    id: 2,
    name: "AI Preptor Payal",
    subtitle: "Data Engineering Interviewer from Meta",
    description:
      "Payal's Preptor exhibits a deep knowledge of how data engineering interviews are conducted at Meta and other small and big companies. She is an expert SQL programmer and conducts interviews very interactively.",
    imageUrl: "/src/assets/LandingPage/PayalAIFace.png",
  },
  {
    id: 3,
    name: "AI Preptor Darshan",
    subtitle: "ML Interviewer at Amazon",
    description:
      "This upcoming Preptor is a modeled after a very talented staff ML scientist with a 6+ year tenure at Amazon. He has conducted several ML depth and breadth interviews.",
    imageUrl: "/src/assets/LandingPage/DarshanAIFace.png",
  },
  {
    id: 4,
    name: "AI Preptor Rakesh",
    subtitle: "SMobile Interviewer at Google",
    description:
      "This preptor takes after Rakesh who has extensive software engineering experience with specialization in Mobile Development. Rakesh has worked at and interviewed several candidates at Meta, Twitter, Snap, and Google.",
    imageUrl: "/src/assets/LandingPage/RakeshAIFace.png",
  },
];

const PreptorIntros = () => {
  return (
    <div className="flex justify-center text-center">
      <div className="w-[85%] flex flex-col items-center">
        <div className="font-bold text-4xl flex gap-2 justify-center mt-10">
          Meet our upcoming <div className="text-main-color-900">Preptors</div>
        </div>
        <div className="mt-3 font-bold text-2xl w-[90%] text-box-font-color-900">
          Our Preptors mirror real tutors' unique styles, offering personalized,
          interactive course and 24/7 guidance on our platform
        </div>
        <div className="mb-20">
          {PreptorInfo.map((preptor) => (
            <div
              key={preptor.id}
              className={clsx(
                "items-center text-start justify-between my-10",
                preptor.id % 2 ? "flex" : "flex flex-row-reverse"
              )}
            >
              <div className="relative">
                <div className="bg-main-color-100 p-5 rounded-2xl">
                  <img src={preptor.imageUrl} width={150} />
                </div>
                <div className="absolute flex bg-white-50 p-1.5 flex-col top-44 rounded-xl text-center">
                  <div className="w-[180px] font-bold text-lg">
                    {preptor.name}
                  </div>
                  <div className="w-[180px] text-box-font-color-900 font-medium text-xs">
                    {preptor.subtitle}
                  </div>
                </div>
              </div>
              <div className="w-[75%] flex text-lg">{preptor.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PreptorIntros;
