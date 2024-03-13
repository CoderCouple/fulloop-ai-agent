const QuickStartElements = [
  {
    id: 1,
    preview: "/src/assets/LandingPage/SignupPage.png",
    icon: "src/assets/LandingPage/SignupIcon.png",
    title: "1. Signup/Login",
    description:
      "Begin your journey with Preptor by logging in. Once inside, you'll gain access to your personalized dashboard, showcasing your Streaks, Interview score, history and performance",
  },
  {
    id: 2,
    preview: "/src/assets/LandingPage/InterviewScreenPage.png",
    icon: "src/assets/LandingPage/InterviewIcon.png",
    title: "2. Interview",
    description:
      "In the interview phase with AI Preptor, candidates are presented with coding question of the FAANG standard. The process is interactive and thorough. It takes you through a question with examples, problem solving session and pushes you to optimize your algorithmic complexity. It also provides a live coding environment with capabilities to run and debug the test cases.",
  },
  {
    id: 3,
    preview: "/src/assets/LandingPage/FeedbackPage.png",
    icon: "src/assets/LandingPage/FeedbackIcon.png",
    title: "3. Feedback",
    description:
      "The feedback is comprehensive, designed by the real frameworks used in TierA tech companies. Candidates get a hire rating depending on time taken at each stage, algorithmic complexity and code quality. We evaluate candidates on Problem Solving, Coding, Debugging, Optimization and Communication with a 5 point rating system. We also provide 2 -3 ideal solutions and discuss pros and cons of each and suggest improvements in candidates final solutions",
  },
];

const QuickStart = () => {
  return (
    <div className="w-full bg-main-color-900 flex flex-col items-center max-lg:px-4 pb-20">
      <div className="lg:w-[70%] flex flex-col items-center">
        <div className="mt-5 text-xl text-white-50">QUICK START</div>
        <div className="text-4xl font-bold text-white-50 text-center mt-5 min-w-40">
          Prepto conducts mock interview in 3 simple
        </div>
        <div className="flex items-center w-full mt-20">
          <div className="flex flex-col items-center w-full">
            {QuickStartElements.map((element) => (
              <div className="flex max-sm:flex-col items-center sm:justify-between sm:w-full mb-10">
                <img
                  src={element.preview}
                  width="35%"
                  className="min-w-[250px]"
                />
                <div className="flex flex-col items-center max-sm:mt-6 md:ms-10">
                  <img src={element.icon} width={60} />
                  <div className="font-medium text-lg text-white-50 mt-3">
                    {element.title}
                  </div>
                  <div className="text-sm max-w-[500px] text-white-50 mt-1 text-center">
                    {element.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickStart;
