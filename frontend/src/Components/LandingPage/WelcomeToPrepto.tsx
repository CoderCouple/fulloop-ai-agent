import Button from "@src/Shared/Button/Button";

interface WelcomeToPreptoProps {
  width: number;
}

const WelcomeToPrepto = ({ width }: WelcomeToPreptoProps) => {
  let videoWidth = width < 768 ? width - 80 : 440;
  let videoHeight = width < 768 ? width * 0.5 : 315;

  return (
    <div className="flex justify-center relative bg-main-color-50">
      <div className="flex max-[769px]:flex-col sm:w-[85%] items-center z-10 justify-between mb-16 max-sm:px-4">
        <div className="flex-row sm:w-4/6">
          <div className="text-lg font-semibold text-main-color-900">
            Welcome to Prepto
          </div>
          <div className="flex flex-col">
            <span className="text-4xl font-bold">
              Close your tech headcounts faster with
              <span className="text-main-color-900 ms-2">
                Preptor—our superhuman AI interviewer.
              </span>
            </span>
            <span className="text-2xl text-black-600">
              Experience the new generation of smarter, more cost-effective
              hiring.
            </span>
          </div>
          <div className="text-lg font-medium text-box-font-900 mt-10">
            Our AI interviewer modeled after experienced FAANG interviewers can
            conduct thousands of in-depth tech interviews in a day and provide
            comprehensive feedback on each candidate to help you make smart and
            quick hiring decisions.
          </div>
          <div className="flex gap-4 mt-6">
            {/* <a href="/sign-in">
              <Button title="Try now" className="text-xl rounded-full z-5" />
            </a> */}
            <a href="https://docs.google.com/forms/d/e/1FAIpQLSdhmurU8QsUl1M_qq7bwISNUxpIUvsbnngRhmcbgB_jvuh5aw/viewform?usp=sf_link">
              <Button
                title="Schedule Demo"
                className="text-xl rounded-full z-5"
              />
            </a>
          </div>
        </div>
        <div className="max-sm:mt-16 min-[769px]:ps-10">
          <div className="flex flex-col items-center mt-5">
            {/* <img
              width={300}
              height={0}
              src="/assets/LandingPage/PayalImage.png"
              alt=""
            /> */}
            <div className="bg-white-50 py-3 px-3 mx-2 rounded-xl flex flex-col items-center">
              <iframe
                width={`${videoWidth}`}
                height={`${videoHeight}`}
                src="https://www.youtube.com/embed/-ZgqMgjqYPE?si=_R7Ri6YMSYVr8Chs&rel=0"
                title="youtube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <div className="flex items-center flex-col mb-2 pb-1 border-solid border-b-2">
                <div className="font-bold text-lg">Meet Pi</div>
                <div className="font-bold text-lg">
                  Superhuman AI coding interviewer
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
