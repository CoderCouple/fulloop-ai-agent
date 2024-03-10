const QuickStart = () => {
  return (
    <div className="w-full bg-main-color-900 flex flex-col items-center pb-24">
      <div className="w-[85%] flex flex-col items-center">
        <div className="mt-5 text-xl text-white-50">QUICK START</div>
        <div className="text-4xl font-bold text-white-50 text-center mt-5 min-w-40">
          Prepto conducts mock interview in 3 simple
        </div>
        <div className="flex items-center w-full m-0 p-0">
          <div className="w-1/2 flex flex-col justify-start">
            <img
              src="/src/assets/LandingPage/SignupPage.png"
              width={500}
              className="mt-20"
            />
            <img
              src="/src/assets/LandingPage/InterviewPage.png"
              width={500}
              className="pb-10"
            />
            <img
              src="/src/assets/LandingPage/FeedbackPage.png"
              width={500}
              className="pb-12"
            />
          </div>
          <div className="w-1/2 flex flex-col items-center">
            <div className="flex flex-col items-center">
              <img src="src/assets/LandingPage/SignupIcon.png" width={60} />
              <div className="font-medium text-lg text-white-50 mt-3">
                Signup/Login
              </div>
              <div className="text-sm max-w-[500px] text-center text-white-50 mt-1">
                Begin your journey with Preptor by logging in. Once inside,
                you'll gain access to your personalized dashboard, showcasing
                your Streaks, Interview score, history and performance
              </div>
            </div>
            <div className="border-dashed border-r-2 border-white-50 h-[150px] my-5 w-0" />
            <div className="flex justify-center flex-col items-center">
              <img
                src="src/assets/LandingPage/InterviewIcon.png"
                width={60}
                height={60}
              />
              <div className="font-medium text-lg text-white-50 mt-3">
                Interview
              </div>
              <div className="text-sm max-w-[500px] text-center text-white-50 mt-1">
                In the interview phase with AI Preptor, candidates are presented
                with coding question of the FAANG standard. The process is
                interactive and thorough. It takes you through a question with
                examples, problem solving session and pushes you to optimize
                your algorithmic complexity. It also provides a live coding
                environment with capabilities to run and debug the test cases.
              </div>
            </div>
            <div className="border-dashed border-r-2 border-white-50 h-[150px] my-5 w-0" />
            <div className="flex justify-center flex-col items-center">
              <img
                src="src/assets/LandingPage/FeedbackIcon.png"
                width={60}
                height={60}
              />
              <div className="font-medium text-lg text-white-50 mt-3">
                Feedback
              </div>
              <div className="text-sm max-w-[500px] text-center text-white-50 mt-1">
                The feedback is comprehensive, designed by the real frameworks
                used in TierA tech companies. Candidates get a hire rating
                depending on time taken at each stage, algorithmic complexity
                and code quality. We evaluate candidates on Problem Solving,
                Coding, Debugging, Optimization and Communication with a 5 point
                rating system. We also provide 2 -3 ideal solutions and discuss
                pros and cons of each and suggest improvements in candidates
                final solutions
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickStart;
