import Button from "@src/Shared/Button/Button";

const WelcomeToPrepto = () => {
  return (
    <div className="flex justify-center relative">
      <img
        src="/src/assets/LandingPage/landing_background_1.svg"
        width={0}
        height={0}
        className="w-full absolute z-0"
        alt=""
      />
      <div className="flex w-[85%] h-[52vw] items-center z-10 justify-between">
        <div className="flex-row w-4/6">
          <div className="text-lg font-semibold text-main-color-900">
            Welcome to Prepto
          </div>
          <div className="flex text-4xl flex-col font-bold">
            <div className="text-black">Exprience Real-World</div>
            <div className="lg:flex gap-2">
              <div className="text-main-color-900">FAANG</div>
              <div className="text-black-950">
                like technical interviews with
              </div>
            </div>
            <div className="lg:flex gap-2">
              <div className="text-main-color-900">Preptor:</div>
              <div className="text-black-950">The Ultimate</div>
            </div>
            <div>AI Interviewer</div>
          </div>
          <div className="text-lg font-medium text-box-font-900 mt-10">
            Our AI interviewer modeled after experienced FAANG interviewers
            conducts in-depth mock interviews, mirroring the rigor of FAANG tech
            interviews, and provides comprehensive feedback to enhance your
            skills.
          </div>
          <a href="/home">
            <Button title="Let's Start" className="rounded-full z-5 mt-6" />
          </a>
        </div>
        <div className="px-10">
          <div className="flex flex-col items-center">
            <img
              width={300}
              height={0}
              src="/src/assets/LandingPage/PayalImage.png"
              alt=""
            />
            <div className="bg-white-50 px-4 py-2 rounded-xl">
              <div className="flex items-center flex-col mb-2 pb-1 border-solid border-b-2">
                <div className="font-bold text-lg">Meet AI Preptor Payal</div>
                <div className="font-bold text-lg">
                  FAANG conding interviewer
                </div>
              </div>
              <div className="text-xs text-box-font-color-900 font-semibold">
                This Preptor is modeled after senior software engineer, Payal.
                She is
                <ul className="list-disc ms-4">
                  <li>Experienced at Meta, Snap and Uber</li>
                  <li>Has Interviewed 100s of tech candidates</li>
                  <li>
                    Provides extensive feedback using the frameworks at FAANG
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeToPrepto;
