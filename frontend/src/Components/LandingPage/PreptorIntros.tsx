import clsx from "clsx";

const PreptorInfo = [
  {
    id: 1,
    name: "AI Preptor Sunil",
    interviewerType: "System Design Interviewer",
    from: "Amazon, Ebay, Yahoo",
    description:
      "Sunil is a full stack engineer with extensive experience in all aspects of software engineering - backend, frontend and even mobile. He imparts his senior engineer knowledge to his preptor who takes you to the depths of system design.",
    imageUrl: "/assets/LandingPage/SunilAIFace.png",
  },
  {
    id: 2,
    name: "AI Preptor Payal",
    interviewerType: "Data Engineering Interviewer",
    from: "Meta",
    description:
      "Payal's Preptor exhibits a deep knowledge of how data engineering interviews are conducted at Meta and other small and big companies. She is an expert SQL programmer and conducts interviews very interactively.",
    imageUrl: "/assets/LandingPage/PayalAIFace.png",
  },
  {
    id: 3,
    name: "AI Preptor Darshan",
    interviewerType: "ML Interviewer",
    from: "Amazon",
    description:
      "This upcoming Preptor is a modeled after a very talented staff ML scientist with a 6+ year tenure at Amazon. He has conducted several ML depth and breadth interviews.",
    imageUrl: "/assets/LandingPage/DarshanAIFace.png",
  },
  {
    id: 4,
    name: "AI Preptor Rakesh",
    interviewerType: "Mobile Interviewer",
    from: "Google",
    description:
      "This preptor takes after Rakesh who has extensive software engineering experience with specialization in Mobile Development. Rakesh has worked at and interviewed several candidates at Meta, Twitter, Snap, and Google.",
    imageUrl: "/assets/LandingPage/RakeshAIFace.png",
  },
];

const PreptorIntros = () => {
  return (
    <div
      id="preptor-intro"
      className="flex justify-center text-center bg-white-50"
    >
      <div className="max-md:px-4 md:w-[85%] flex flex-col items-center">
        <p className="font-bold text-4xl md:flex gap-2 justify-center mt-10">
          Meet our upcoming <p className="text-main-color-900">Preptors</p>
        </p>
        <div className="mt-3 font-bold text-2xl w-[90%] text-box-font-color-900">
          AI avatars trained to emulate the interview styles and rigor of
          seasoned tech professionals from leading MAANG companies.
        </div>
        <div className="mb-20 xl:grid xl:grid-cols-2 xl:gap-4 my-10">
          {PreptorInfo.map((preptor) => (
            <div className="overflow-hidden rounded-lg bg-white shadow-md ">
              <div className="px-4 py-5 sm:p-6">
                <div
                  key={preptor.id}
                  className={clsx(
                    "max-xl:items-center text-start justify-between gap-5 max-md:flex-col",
                    preptor.id % 2 ? "flex" : "flex md:max-xl:flex-row-reverse"
                  )}
                >
                  <div className="relative">
                    <div className="bg-main-color-100 p-5 rounded-t-2xl">
                      <img src={preptor.imageUrl} width={150} />
                    </div>
                    <div className="flex bg-main-color-900 p-1.5 flex-col top-44 rounded-b-xl text-center">
                      <div className="w-[180px] text-white-50 font-bold text-lg">
                        {preptor.name}
                      </div>
                    </div>
                  </div>
                  <div className="xl:pt-2 2xl:pt-5 max-md:text-center md:w-[90%] flex-col flex text-lg">
                    <div>
                      <div className="font-bold text-2xl">
                        {preptor.interviewerType}
                      </div>
                      <div className="text-slate-600 text-md">
                        {preptor.from}{" "}
                      </div>
                    </div>
                    <div>{preptor.description}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PreptorIntros;
