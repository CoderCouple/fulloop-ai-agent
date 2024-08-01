import { fontSizes } from "@src/Shared/fontSizes";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

interface LooperStepsProps {
  width: number;
}

const LooperSteps = ({ width }: LooperStepsProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollHeight, setScrollHeight] = useState(0);

  const getScrollFactor = (width_: number) => {
    if (1024 <= width_ && width_ < 1300) {
      return 420;
    } else if (width_ >= 1300) {
      return 550;
    }
    return 1;
  };

  const SCROLL_FACTOR = getScrollFactor(width);

  const STEPS = [
    {
      step: "Resume Review",
      description:
        "Analyze resumes with AI precision, highlighting key sections for quick insights.",
      fromHeight: 0,
      toHeight: 0.5 * SCROLL_FACTOR,
      src: "/assets/LandingPage/ResumeReviewScreenshot.png",
    },
    {
      step: "Tech Screening",
      description:
        "Conduct dynamic interviews with job specific questions based on each candidate's resume.",
      fromHeight: 0.5 * SCROLL_FACTOR,
      toHeight: 1.5 * SCROLL_FACTOR,
      src: "/assets/LandingPage/TechScreeningScreenshot.png",
    },
    {
      step: "Coding Interview",
      description:
        "Experience seamless coding interviews with real-time follow up questions and feedback.",
      fromHeight: 1.5 * SCROLL_FACTOR,
      toHeight: 2.5 * SCROLL_FACTOR,
      src: "/assets/LandingPage/CodingInterviewScreenshot.png",
    },
    {
      step: "Candidate Evaluation",
      description: "Detailed insights and recommendations for each interview.",
      fromHeight: 2.5 * SCROLL_FACTOR,
      toHeight: 3.5 * SCROLL_FACTOR,
      src: "/assets/LandingPage/CandidateEvaluationScreenshot.png",
    },
  ];

  const onScroll = () => {
    if (ref.current) {
      const rect = ref.current?.getBoundingClientRect();

      if (rect.top < 0) {
        setScrollHeight(Math.abs(rect.top));
      }
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="flex flex-col items-center bg-white-50">
        <div className="flex flex-col mt-14">
          <h1
            className={`${fontSizes["heading-2"]} text-center font-semibold text-2xl md:text-3xl my-3 md:mx-auto mx-10`}
          >
            You configure the job description,{" "}
            <span className="text-primary-900">Loopers</span> will do everything
            else.
          </h1>
          <p
            className={`${fontSizes["heading-5"]} text-center mx-10 md:mx-auto max-w-xl`}
          >
            Experience the power and precision of AI conducting interviews and
            evaluating candidates
          </p>
        </div>
        <div className="flex flex-row mx-8 w-[70%]  justify-center" ref={ref}>
          <div className="lg:w-[40%] lg:sticky lg:top-32  lg:h-[15%] lg: min-h-[500px] lg:mr-3 pt-28">
            <div className="relative w-full lg:border-l-2 border-l-black-300 ease-in ">
              {STEPS.map((step) => (
                <div className="flex items-center mb-6 max-lg:mb-5">
                  {step.fromHeight <= scrollHeight &&
                    scrollHeight < step.toHeight && (
                      <div className="absolute -left-1 h-14 w-1.5 bg-primary-900 rounded-full max-lg:hidden" />
                    )}
                  <div
                    className={clsx(
                      {
                        [`${fontSizes["heading-3"]} lg:font-bold lg:text-primary-900`]:
                          step.fromHeight <= scrollHeight &&
                          scrollHeight < step.toHeight,
                      },
                      " lg:ease-in lg:duration-300 lg:pl-3 flex flex-col w-full justify-center max-lg:text-lg"
                    )}
                  >
                    <div
                      className={
                        "max-lg:mb-3 max-lg:text-xl max-lg:font-semibold"
                      }
                    >
                      {step.step}
                    </div>
                    {step.fromHeight <= scrollHeight &&
                      scrollHeight < step.toHeight && (
                        <div
                          className={`${fontSizes["heading-7"]} font-normal max-lg:mb-3 max-lg:font-light text-gray-400`}
                        >
                          {step.description}
                        </div>
                      )}
                    <div className="lg:hidden  flex justify-center">
                      {/* <video
                        src={step.src}
                        autoPlay
                        loop
                        playsInline
                        muted
                        width="100%"
                        className="h-auto min-w-[250px] border-2"
                      /> */}
                      <img
                        className="h-auto min-w-[250px] rounded-lg border-2 border-primary-900"
                        alt=""
                        src={step.src}
                        width="100%"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="w-[60%] flex justify-center items-center flex-col max-lg:hidden pt-24 pb-16">
            {STEPS.map((step, index) => (
              <>
                <div
                  className={clsx("w-[100%] mt-2 min-w-[400px]", {
                    "mb-48": index < STEPS.length - 1,
                  })}
                >
                  {/* <video
                    src={step.src}
                    autoPlay
                    loop
                    playsInline
                    muted
                    width="100%"
                    className="h-auto min-w-[250px] border-2"
                  /> */}
                  <img
                    className="h-auto min-w-[250px] rounded-lg border-2 border-primary-900"
                    alt=""
                    src={step.src}
                    width="100%"
                  />
                </div>
              </>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default LooperSteps;
